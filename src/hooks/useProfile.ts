/**
 * Hook for fetching and managing scientist profile data
 * Uses mock data when Supabase is not configured
 */

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { isMockMode, getMockProfile, updateMockProfile } from '../lib/mock-data';
import type { ScientistProfile } from '../types/database';

interface UseProfileResult {
  profile: ScientistProfile | null;
  isLoading: boolean;
  error: Error | null;
  updateProfile: (updates: Partial<ScientistProfile>) => Promise<boolean>;
  refresh: () => Promise<void>;
}

export function useProfile(userId?: string): UseProfileResult {
  const [profile, setProfile] = useState<ScientistProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchProfile = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    // Use mock data if Supabase is not configured
    if (isMockMode()) {
      await new Promise(resolve => setTimeout(resolve, 300));
      const mockProfile = getMockProfile();
      // If userId is provided and doesn't match, simulate not found
      if (userId && userId !== mockProfile.id) {
        setProfile(null);
      } else {
        setProfile(mockProfile);
      }
      setIsLoading(false);
      return;
    }

    try {
      if (!userId) {
        setIsLoading(false);
        return;
      }
      const { data, error: supabaseError } = await supabase
        .from('public_user_profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (supabaseError) {
        throw new Error(supabaseError.message);
      }

      setProfile(data as ScientistProfile);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch profile'));
      // Fall back to mock data on error
      if (isMockMode()) {
        setProfile(getMockProfile());
      }
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfileFn = useCallback(async (updates: Partial<ScientistProfile>): Promise<boolean> => {
    if (isMockMode()) {
      const updatedProfile = updateMockProfile(updates);
      setProfile(updatedProfile);
      return true;
    }

    if (!profile?.id) return false;

    try {
      const { error: supabaseError } = await supabase
        .from('user_profiles')
        .update(updates)
        .eq('id', profile.id);

      if (supabaseError) {
        throw new Error(supabaseError.message);
      }

      setProfile(prev => prev ? { ...prev, ...updates, updated_at: new Date().toISOString() } : null);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to update profile'));
      return false;
    }
  }, [profile?.id]);

  return {
    profile,
    isLoading,
    error,
    updateProfile: updateProfileFn,
    refresh: fetchProfile,
  };
}
