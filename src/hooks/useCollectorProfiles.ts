/**
 * Hook for batch-fetching collector profiles for specimens.
 * Uses the public_user_profiles view which respects visibility settings server-side.
 * Returns a Map from user_id to their public profile.
 */

import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { isMockMode, getMockProfile } from '../lib/mock-data';
import type { ScientistProfile } from '../types/database';

export function useCollectorProfiles(userIds: string[]): {
  profiles: Map<string, ScientistProfile>;
  isLoading: boolean;
} {
  const [profiles, setProfiles] = useState<Map<string, ScientistProfile>>(new Map());
  const [isLoading, setIsLoading] = useState(false);

  // Deduplicate and sort for stable dependency
  const uniqueIds = useMemo(() => {
    return [...new Set(userIds)].sort();
  }, [userIds]);

  const idsKey = uniqueIds.join(',');

  useEffect(() => {
    if (uniqueIds.length === 0) {
      setProfiles(new Map());
      return;
    }

    let cancelled = false;

    async function fetchProfiles() {
      setIsLoading(true);

      if (isMockMode()) {
        await new Promise(resolve => setTimeout(resolve, 100));
        if (cancelled) return;
        const mockProfile = getMockProfile();
        const map = new Map<string, ScientistProfile>();
        for (const id of uniqueIds) {
          if (id === mockProfile.id) {
            map.set(id, mockProfile);
          }
        }
        setProfiles(map);
        setIsLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('public_user_profiles')
          .select('*')
          .in('id', uniqueIds);

        if (error) throw error;
        if (cancelled) return;

        const map = new Map<string, ScientistProfile>();
        for (const profile of (data || []) as ScientistProfile[]) {
          map.set(profile.id, profile);
        }
        setProfiles(map);
      } catch {
        // On error, return empty map — don't break the page
        if (!cancelled) setProfiles(new Map());
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchProfiles();
    return () => { cancelled = true; };
  }, [idsKey]);

  return { profiles, isLoading };
}
