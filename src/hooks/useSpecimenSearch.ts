/**
 * Hook for searching and filtering specimens
 * Combines specimen data with filter state and debounced filtering
 */

import { useState, useMemo, useCallback } from 'react';
import { useSpecimens } from './useSpecimens';
import { useDebounce } from './useDebounce';
import { filterSpecimens } from '../lib/filterSpecimens';
import {
  defaultSearchCriteria,
  hasActiveFilters,
  countActiveFilters,
} from '../types/search';
import type { SpecimenSearchCriteria, FilterMode } from '../types/search';
import type { SharkSpecimen } from '../types/database';

interface UseSpecimenSearchResult {
  // Data
  specimens: SharkSpecimen[];
  filteredSpecimens: SharkSpecimen[];
  totalCount: number;
  matchCount: number;

  // Loading states
  isLoading: boolean;
  error: Error | null;

  // Filter state
  criteria: SpecimenSearchCriteria;
  hasFilters: boolean;
  activeFilterCount: number;

  // Filter actions
  updateEnumFilter: <K extends keyof SpecimenSearchCriteria>(
    key: K,
    values: string[]
  ) => void;
  updateEnumMode: <K extends keyof SpecimenSearchCriteria>(
    key: K,
    mode: FilterMode
  ) => void;
  updateRangeFilter: <K extends keyof SpecimenSearchCriteria>(
    key: K,
    min: number | undefined,
    max: number | undefined
  ) => void;
  updateRangeMode: <K extends keyof SpecimenSearchCriteria>(
    key: K,
    mode: FilterMode
  ) => void;
  updateTextFilter: (query: string) => void;
  updateTextMode: (mode: FilterMode) => void;
  updateSpeciesFilter: (speciesIds: number[]) => void;
  updateSpeciesMode: (mode: FilterMode) => void;
  clearFilters: () => void;

  // Specimen actions
  deleteSpecimen: (id: string) => Promise<boolean>;
  refresh: () => Promise<void>;
}

export function useSpecimenSearch(): UseSpecimenSearchResult {
  const { specimens, isLoading, error, deleteSpecimen, refresh } =
    useSpecimens();
  const [criteria, setCriteria] =
    useState<SpecimenSearchCriteria>(defaultSearchCriteria);

  // Debounce the criteria for filtering
  const debouncedCriteria = useDebounce(criteria, 300);

  // Filter specimens using debounced criteria, then sort available before unavailable
  const filteredSpecimens = useMemo(() => {
    const filtered = hasActiveFilters(debouncedCriteria)
      ? filterSpecimens(specimens, debouncedCriteria)
      : specimens;
    return [...filtered].sort((a, b) => {
      if (a.available === b.available) return 0;
      return a.available ? -1 : 1;
    });
  }, [specimens, debouncedCriteria]);

  // Update enum filter values
  const updateEnumFilter = useCallback(
    <K extends keyof SpecimenSearchCriteria>(key: K, values: string[]) => {
      setCriteria((prev) => ({
        ...prev,
        [key]: {
          ...prev[key],
          values,
        },
      }));
    },
    []
  );

  // Update enum filter mode
  const updateEnumMode = useCallback(
    <K extends keyof SpecimenSearchCriteria>(key: K, mode: FilterMode) => {
      setCriteria((prev) => ({
        ...prev,
        [key]: {
          ...prev[key],
          mode,
        },
      }));
    },
    []
  );

  // Update range filter values
  const updateRangeFilter = useCallback(
    <K extends keyof SpecimenSearchCriteria>(
      key: K,
      min: number | undefined,
      max: number | undefined
    ) => {
      setCriteria((prev) => ({
        ...prev,
        [key]: {
          ...prev[key],
          min,
          max,
        },
      }));
    },
    []
  );

  // Update range filter mode
  const updateRangeMode = useCallback(
    <K extends keyof SpecimenSearchCriteria>(key: K, mode: FilterMode) => {
      setCriteria((prev) => ({
        ...prev,
        [key]: {
          ...prev[key],
          mode,
        },
      }));
    },
    []
  );

  // Update text filter
  const updateTextFilter = useCallback((query: string) => {
    setCriteria((prev) => ({
      ...prev,
      extendedInfo: {
        ...prev.extendedInfo,
        query,
      },
    }));
  }, []);

  // Update text filter mode
  const updateTextMode = useCallback((mode: FilterMode) => {
    setCriteria((prev) => ({
      ...prev,
      extendedInfo: {
        ...prev.extendedInfo,
        mode,
      },
    }));
  }, []);

  // Update species filter
  const updateSpeciesFilter = useCallback((speciesIds: number[]) => {
    setCriteria((prev) => ({
      ...prev,
      speciesIds: {
        ...prev.speciesIds,
        values: speciesIds,
      },
    }));
  }, []);

  // Update species filter mode
  const updateSpeciesMode = useCallback((mode: FilterMode) => {
    setCriteria((prev) => ({
      ...prev,
      speciesIds: {
        ...prev.speciesIds,
        mode,
      },
    }));
  }, []);

  // Clear all filters
  const clearFilters = useCallback(() => {
    setCriteria(defaultSearchCriteria);
  }, []);

  return {
    specimens,
    filteredSpecimens,
    totalCount: specimens.length,
    matchCount: filteredSpecimens.length,
    isLoading,
    error,
    criteria,
    hasFilters: hasActiveFilters(criteria),
    activeFilterCount: countActiveFilters(criteria),
    updateEnumFilter,
    updateEnumMode,
    updateRangeFilter,
    updateRangeMode,
    updateTextFilter,
    updateTextMode,
    updateSpeciesFilter,
    updateSpeciesMode,
    clearFilters,
    deleteSpecimen,
    refresh,
  };
}
