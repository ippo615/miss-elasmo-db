/**
 * Search and Filter Type Definitions
 * Used for the specimen search feature
 */

import type {
  Sex,
  Maturity,
  TagType,
  ReleaseCondition,
  SampleType,
  Tide,
} from './database';

export type Availability = 'available' | 'unavailable';

/**
 * Filter mode: include matches or exclude matches
 */
export type FilterMode = 'include' | 'exclude';

/**
 * Range filter for numeric values
 */
export interface RangeFilter {
  min?: number;
  max?: number;
  mode: FilterMode;
}

/**
 * Multi-select filter for enum values
 */
export interface EnumFilter<T extends string> {
  values: T[];
  mode: FilterMode;
}

/**
 * Text search filter
 */
export interface TextFilter {
  query: string;
  mode: FilterMode;
}

/**
 * Complete search criteria for specimens
 */
export interface SpecimenSearchCriteria {
  // Enum filters (multi-select)
  sex: EnumFilter<Sex>;
  maturity: EnumFilter<Maturity>;
  tagType: EnumFilter<TagType>;
  releaseCondition: EnumFilter<ReleaseCondition>;
  sampleType: EnumFilter<SampleType>;
  tide: EnumFilter<Tide>;
  availability: EnumFilter<Availability>;

  // Numeric range filters
  preCaudalLength: RangeFilter;
  finLength: RangeFilter;
  tailLength: RangeFilter;
  standardLength: RangeFilter;
  girth: RangeFilter;
  hookTime: RangeFilter;
  soakTime: RangeFilter;
  depth: RangeFilter;
  salinity: RangeFilter;
  temperature: RangeFilter;

  // Species filter (multi-select by ID)
  speciesIds: {
    values: number[];
    mode: FilterMode;
  };

  // Text search
  extendedInfo: TextFilter;
}

/**
 * Default empty search criteria
 */
export const defaultSearchCriteria: SpecimenSearchCriteria = {
  sex: { values: [], mode: 'include' },
  maturity: { values: [], mode: 'include' },
  tagType: { values: [], mode: 'include' },
  releaseCondition: { values: [], mode: 'include' },
  sampleType: { values: [], mode: 'include' },
  tide: { values: [], mode: 'include' },
  availability: { values: [], mode: 'include' },
  preCaudalLength: { mode: 'include' },
  finLength: { mode: 'include' },
  tailLength: { mode: 'include' },
  standardLength: { mode: 'include' },
  girth: { mode: 'include' },
  hookTime: { mode: 'include' },
  soakTime: { mode: 'include' },
  depth: { mode: 'include' },
  salinity: { mode: 'include' },
  temperature: { mode: 'include' },
  speciesIds: { values: [], mode: 'include' },
  extendedInfo: { query: '', mode: 'include' },
};

/**
 * Check if any filters are active
 */
export function hasActiveFilters(criteria: SpecimenSearchCriteria): boolean {
  // Check enum filters
  if (criteria.sex.values.length > 0) return true;
  if (criteria.maturity.values.length > 0) return true;
  if (criteria.tagType.values.length > 0) return true;
  if (criteria.releaseCondition.values.length > 0) return true;
  if (criteria.sampleType.values.length > 0) return true;
  if (criteria.tide.values.length > 0) return true;

  // Check range filters
  const rangeFields = [
    'preCaudalLength',
    'finLength',
    'tailLength',
    'standardLength',
    'girth',
    'hookTime',
    'soakTime',
    'depth',
    'salinity',
    'temperature',
  ] as const;

  for (const field of rangeFields) {
    const filter = criteria[field];
    if (filter.min !== undefined || filter.max !== undefined) return true;
  }

  // Check species
  if (criteria.speciesIds.values.length > 0) return true;

  // Check text search
  if (criteria.extendedInfo.query.trim() !== '') return true;

  return false;
}

/**
 * Count the number of active filters
 */
export function countActiveFilters(criteria: SpecimenSearchCriteria): number {
  let count = 0;

  // Count enum filters
  if (criteria.sex.values.length > 0) count++;
  if (criteria.maturity.values.length > 0) count++;
  if (criteria.tagType.values.length > 0) count++;
  if (criteria.releaseCondition.values.length > 0) count++;
  if (criteria.sampleType.values.length > 0) count++;
  if (criteria.tide.values.length > 0) count++;

  // Count range filters
  const rangeFields = [
    'preCaudalLength',
    'finLength',
    'tailLength',
    'standardLength',
    'girth',
    'hookTime',
    'soakTime',
    'depth',
    'salinity',
    'temperature',
  ] as const;

  for (const field of rangeFields) {
    const filter = criteria[field];
    if (filter.min !== undefined || filter.max !== undefined) count++;
  }

  // Count species
  if (criteria.speciesIds.values.length > 0) count++;

  // Count text search
  if (criteria.extendedInfo.query.trim() !== '') count++;

  return count;
}
