/**
 * Hook for fetching and managing species data
 * Uses mock data when Supabase is not configured
 */

import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { mockSpecies, isMockMode } from '../lib/mock-data';
import type { Species } from '../types/database';

interface UseSpeciesResult {
  species: Species[];
  isLoading: boolean;
  error: Error | null;
  getSpeciesById: (id: number) => Species | undefined;
  searchSpecies: (query: string) => Species[];
}

export function useSpecies(): UseSpeciesResult {
  const [species, setSpecies] = useState<Species[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchSpecies() {
      setIsLoading(true);
      setError(null);

      // Use mock data if Supabase is not configured
      if (isMockMode()) {
        // Simulate network delay for realistic UX
        await new Promise(resolve => setTimeout(resolve, 300));
        setSpecies(mockSpecies);
        setIsLoading(false);
        return;
      }

      try {
        const { data, error: supabaseError } = await supabase
          .from('species')
          .select('*')
          .order('common_name');

        if (supabaseError) {
          throw new Error(supabaseError.message);
        }

        setSpecies((data as Species[]) || []);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch species'));
        // Fall back to mock data on error
        setSpecies(mockSpecies);
      } finally {
        setIsLoading(false);
      }
    }

    fetchSpecies();
  }, []);

  const getSpeciesById = useMemo(() => {
    const speciesMap = new Map(species.map(s => [s.id, s]));
    return (id: number) => speciesMap.get(id);
  }, [species]);

  const searchSpecies = useMemo(() => {
    return (query: string) => {
      if (!query.trim()) return species;

      const lowerQuery = query.toLowerCase();
      return species.filter(s =>
        s.common_name.toLowerCase().includes(lowerQuery) ||
        s.order.toLowerCase().includes(lowerQuery) ||
        s.family.toLowerCase().includes(lowerQuery) ||
        s.genus.toLowerCase().includes(lowerQuery) ||
        s.species.toLowerCase().includes(lowerQuery)
      );
    };
  }, [species]);

  return {
    species,
    isLoading,
    error,
    getSpeciesById,
    searchSpecies,
  };
}
