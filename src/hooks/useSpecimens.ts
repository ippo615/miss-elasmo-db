/**
 * Hook for fetching and managing specimen data
 * Uses mock data when Supabase is not configured
 * Implements soft delete (deleted_at timestamp instead of hard delete)
 */

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { mockSpecimens, isMockMode } from '../lib/mock-data';
import { useAuth } from '../contexts';
import type { SharkSpecimen, SharkSpecimenInsert } from '../types/database';

interface UseSpecimensResult {
  specimens: SharkSpecimen[];
  isLoading: boolean;
  error: Error | null;
  addSpecimen: (specimen: SharkSpecimenInsert) => Promise<SharkSpecimen | null>;
  updateSpecimen: (id: string, updates: Partial<SharkSpecimenInsert>) => Promise<boolean>;
  deleteSpecimen: (id: string) => Promise<boolean>;
  refresh: () => Promise<void>;
}

// In-memory store for mock mode
let mockStore = [...mockSpecimens];

export function useSpecimens(): UseSpecimensResult {
  const { user } = useAuth();
  const [specimens, setSpecimens] = useState<SharkSpecimen[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchSpecimens = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    // Use mock data if Supabase is not configured
    if (isMockMode()) {
      await new Promise(resolve => setTimeout(resolve, 300));
      // Filter out soft-deleted specimens
      const activeSpecimens = mockStore.filter(s => s.deleted_at === null);
      setSpecimens([...activeSpecimens]);
      setIsLoading(false);
      return;
    }

    try {
      // Supabase RLS policy already filters out deleted specimens for non-owners
      // But we also filter client-side to ensure consistency
      const { data, error: supabaseError } = await supabase
        .from('shark_specimens')
        .select('*')
        .is('deleted_at', null)
        .order('created_at', { ascending: false });

      if (supabaseError) {
        throw new Error(supabaseError.message);
      }

      setSpecimens((data as SharkSpecimen[]) || []);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch specimens'));
      // Fall back to mock data on error
      const activeSpecimens = mockStore.filter(s => s.deleted_at === null);
      setSpecimens([...activeSpecimens]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSpecimens();
  }, [fetchSpecimens]);

  const addSpecimen = useCallback(async (specimen: SharkSpecimenInsert): Promise<SharkSpecimen | null> => {
    if (isMockMode()) {
      const newSpecimen: SharkSpecimen = {
        ...specimen,
        id: `mock-${Date.now()}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        deleted_at: null,
      };

      mockStore = [newSpecimen, ...mockStore];
      setSpecimens(prev => [newSpecimen, ...prev]);
      return newSpecimen;
    }

    try {
      const { data, error: supabaseError } = await supabase
        .from('shark_specimens')
        .insert(specimen)
        .select()
        .single();

      if (supabaseError) {
        throw new Error(supabaseError.message);
      }

      const typedData = data as SharkSpecimen | null;
      if (typedData) {
        setSpecimens(prev => [typedData, ...prev]);
      }

      return typedData;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to add specimen'));
      return null;
    }
  }, []);

  const updateSpecimen = useCallback(async (id: string, updates: Partial<SharkSpecimenInsert>): Promise<boolean> => {
    if (isMockMode()) {
      mockStore = mockStore.map(s =>
        s.id === id && s.user_id === user?.id ? { ...s, ...updates, updated_at: new Date().toISOString() } : s
      );
      setSpecimens(prev =>
        prev.map(s => s.id === id && s.user_id === user?.id ? { ...s, ...updates, updated_at: new Date().toISOString() } : s)
      );
      return true;
    }

    try {
      const { error: supabaseError } = await supabase
        .from('shark_specimens')
        .update(updates)
        .eq('id', id)
        .eq('user_id', user!.id);

      if (supabaseError) {
        throw new Error(supabaseError.message);
      }

      setSpecimens(prev =>
        prev.map(s => s.id === id ? { ...s, ...updates, updated_at: new Date().toISOString() } : s)
      );

      return true;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to update specimen'));
      return false;
    }
  }, [user]);

  // Soft delete - sets deleted_at timestamp instead of removing the record
  const deleteSpecimen = useCallback(async (id: string): Promise<boolean> => {
    const deletedAt = new Date().toISOString();

    if (isMockMode()) {
      mockStore = mockStore.map(s =>
        s.id === id && s.user_id === user?.id ? { ...s, deleted_at: deletedAt, updated_at: deletedAt } : s
      );
      // Remove from visible specimens list
      setSpecimens(prev => prev.filter(s => s.id !== id));
      return true;
    }

    try {
      const { error: supabaseError } = await supabase
        .from('shark_specimens')
        .update({ deleted_at: deletedAt })
        .eq('id', id)
        .eq('user_id', user!.id);

      if (supabaseError) {
        throw new Error(supabaseError.message);
      }

      // Remove from visible specimens list
      setSpecimens(prev => prev.filter(s => s.id !== id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete specimen'));
      return false;
    }
  }, [user]);

  return {
    specimens,
    isLoading,
    error,
    addSpecimen,
    updateSpecimen,
    deleteSpecimen,
    refresh: fetchSpecimens,
  };
}
