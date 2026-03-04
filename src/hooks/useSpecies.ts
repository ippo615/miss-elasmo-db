/**
 * Hook for accessing species data
 * Species is static taxonomy reference data — always loaded from the bundled JSON
 */

import { useMemo } from 'react';
import speciesData from '../data/species.json';
import type { Species } from '../types/database';

const allSpecies: Species[] = speciesData as Species[];

interface UseSpeciesResult {
  species: Species[];
  isLoading: boolean;
  error: Error | null;
  getSpeciesById: (id: number) => Species | undefined;
  searchSpecies: (query: string) => Species[];
}

export function useSpecies(): UseSpeciesResult {
  const getSpeciesById = useMemo(() => {
    const speciesMap = new Map(allSpecies.map(s => [s.id, s]));
    return (id: number) => speciesMap.get(id);
  }, []);

  const searchSpecies = useMemo(() => {
    return (query: string) => {
      if (!query.trim()) return allSpecies;

      const lowerQuery = query.toLowerCase();
      return allSpecies.filter(s =>
        s.common_name.toLowerCase().includes(lowerQuery) ||
        s.order.toLowerCase().includes(lowerQuery) ||
        s.family.toLowerCase().includes(lowerQuery) ||
        s.genus.toLowerCase().includes(lowerQuery) ||
        s.species.toLowerCase().includes(lowerQuery)
      );
    };
  }, []);

  return {
    species: allSpecies,
    isLoading: false,
    error: null,
    getSpeciesById,
    searchSpecies,
  };
}
