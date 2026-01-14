/**
 * Hook for fetching and managing specimen data
 * Uses mock data when Supabase is not configured
 */

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { mockSpecimens, isMockMode } from '../lib/mock-data';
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
  const [specimens, setSpecimens] = useState<SharkSpecimen[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchSpecimens = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    // Use mock data if Supabase is not configured
    if (isMockMode()) {
      await new Promise(resolve => setTimeout(resolve, 300));
      setSpecimens([...mockStore]);
      setIsLoading(false);
      return;
    }

    try {
      const { data, error: supabaseError } = await supabase
        .from('shark_specimens')
        .select('*')
        .order('created_at', { ascending: false });

      if (supabaseError) {
        throw new Error(supabaseError.message);
      }

      setSpecimens((data as SharkSpecimen[]) || []);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch specimens'));
      // Fall back to mock data on error
      setSpecimens([...mockStore]);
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
      } as SharkSpecimen;

      mockStore = [newSpecimen, ...mockStore];
      setSpecimens([...mockStore]);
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
        s.id === id ? { ...s, ...updates, updated_at: new Date().toISOString() } : s
      );
      setSpecimens([...mockStore]);
      return true;
    }

    try {
      const { error: supabaseError } = await supabase
        .from('shark_specimens')
        .update(updates)
        .eq('id', id);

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
  }, []);

  const deleteSpecimen = useCallback(async (id: string): Promise<boolean> => {
    if (isMockMode()) {
      mockStore = mockStore.filter(s => s.id !== id);
      setSpecimens([...mockStore]);
      return true;
    }

    try {
      const { error: supabaseError } = await supabase
        .from('shark_specimens')
        .delete()
        .eq('id', id);

      if (supabaseError) {
        throw new Error(supabaseError.message);
      }

      setSpecimens(prev => prev.filter(s => s.id !== id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete specimen'));
      return false;
    }
  }, []);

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
