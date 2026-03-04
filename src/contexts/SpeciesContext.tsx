/**
 * Species Context - Provides species data to all components
 * Loads species data once at app startup and shows loading screen
 */

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import speciesData from '../data/species.json';
import type { Species } from '../types/database';

// Species is static taxonomy reference data — always load from the bundled JSON
const allSpecies: Species[] = speciesData as Species[];

interface SpeciesContextValue {
  species: Species[];
  isLoading: boolean;
  error: Error | null;
  getSpeciesById: (id: number) => Species | undefined;
  searchSpecies: (query: string) => Species[];
}

const SpeciesContext = createContext<SpeciesContextValue | null>(null);

interface SpeciesProviderProps {
  children: ReactNode;
}

export function SpeciesProvider({ children }: SpeciesProviderProps) {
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

  const value: SpeciesContextValue = {
    species: allSpecies,
    isLoading: false,
    error: null,
    getSpeciesById,
    searchSpecies,
  };

  return (
    <SpeciesContext.Provider value={value}>
      {children}
    </SpeciesContext.Provider>
  );
}

/**
 * Hook to access species data from context
 * Must be used within a SpeciesProvider
 */
export function useSpeciesContext(): SpeciesContextValue {
  const context = useContext(SpeciesContext);
  if (!context) {
    throw new Error('useSpeciesContext must be used within a SpeciesProvider');
  }
  return context;
}
