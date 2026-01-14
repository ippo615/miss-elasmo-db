/**
 * Client-side filtering logic for shark specimens
 */

import type { SharkSpecimen } from '../types/database';
import type { SpecimenSearchCriteria, FilterMode } from '../types/search';

/**
 * Apply a filter based on mode (include/exclude)
 */
function applyFilter(matches: boolean, mode: FilterMode): boolean {
  if (mode === 'include') {
    return matches;
  } else {
    return !matches;
  }
}

/**
 * Check if a value is within a range
 */
function isInRange(
  value: number,
  min: number | undefined,
  max: number | undefined
): boolean {
  if (min !== undefined && value < min) return false;
  if (max !== undefined && value > max) return false;
  return true;
}

/**
 * Filter specimens based on search criteria
 */
export function filterSpecimens(
  specimens: SharkSpecimen[],
  criteria: SpecimenSearchCriteria
): SharkSpecimen[] {
  return specimens.filter((specimen) => {
    // Sex filter
    if (criteria.sex.values.length > 0) {
      const matches = specimen.sex
        ? criteria.sex.values.includes(specimen.sex)
        : false;
      if (!applyFilter(matches, criteria.sex.mode)) return false;
    }

    // Maturity filter
    if (criteria.maturity.values.length > 0) {
      const matches = specimen.maturity
        ? criteria.maturity.values.includes(specimen.maturity)
        : false;
      if (!applyFilter(matches, criteria.maturity.mode)) return false;
    }

    // Tag Type filter
    if (criteria.tagType.values.length > 0) {
      const matches = specimen.tag_type
        ? criteria.tagType.values.includes(specimen.tag_type)
        : false;
      if (!applyFilter(matches, criteria.tagType.mode)) return false;
    }

    // Release Condition filter
    if (criteria.releaseCondition.values.length > 0) {
      const matches = specimen.release_condition
        ? criteria.releaseCondition.values.includes(specimen.release_condition)
        : false;
      if (!applyFilter(matches, criteria.releaseCondition.mode)) return false;
    }

    // Sample Type filter
    if (criteria.sampleType.values.length > 0) {
      const matches = specimen.sample_type
        ? criteria.sampleType.values.includes(specimen.sample_type)
        : false;
      if (!applyFilter(matches, criteria.sampleType.mode)) return false;
    }

    // Tide filter
    if (criteria.tide.values.length > 0) {
      const matches = specimen.tide
        ? criteria.tide.values.includes(specimen.tide)
        : false;
      if (!applyFilter(matches, criteria.tide.mode)) return false;
    }

    // Pre-caudal Length range filter
    if (
      criteria.preCaudalLength.min !== undefined ||
      criteria.preCaudalLength.max !== undefined
    ) {
      const matches = isInRange(
        specimen.pre_caudal_length,
        criteria.preCaudalLength.min,
        criteria.preCaudalLength.max
      );
      if (!applyFilter(matches, criteria.preCaudalLength.mode)) return false;
    }

    // Fin Length range filter
    if (
      criteria.finLength.min !== undefined ||
      criteria.finLength.max !== undefined
    ) {
      const matches = isInRange(
        specimen.fin_length,
        criteria.finLength.min,
        criteria.finLength.max
      );
      if (!applyFilter(matches, criteria.finLength.mode)) return false;
    }

    // Tail Length range filter
    if (
      criteria.tailLength.min !== undefined ||
      criteria.tailLength.max !== undefined
    ) {
      const matches = isInRange(
        specimen.tail_length,
        criteria.tailLength.min,
        criteria.tailLength.max
      );
      if (!applyFilter(matches, criteria.tailLength.mode)) return false;
    }

    // Standard Length range filter
    if (
      criteria.standardLength.min !== undefined ||
      criteria.standardLength.max !== undefined
    ) {
      const matches = isInRange(
        specimen.standard_length,
        criteria.standardLength.min,
        criteria.standardLength.max
      );
      if (!applyFilter(matches, criteria.standardLength.mode)) return false;
    }

    // Girth range filter
    if (criteria.girth.min !== undefined || criteria.girth.max !== undefined) {
      const matches = isInRange(
        specimen.girth,
        criteria.girth.min,
        criteria.girth.max
      );
      if (!applyFilter(matches, criteria.girth.mode)) return false;
    }

    // Hook Time range filter
    if (
      criteria.hookTime.min !== undefined ||
      criteria.hookTime.max !== undefined
    ) {
      const matches = isInRange(
        specimen.hook_time,
        criteria.hookTime.min,
        criteria.hookTime.max
      );
      if (!applyFilter(matches, criteria.hookTime.mode)) return false;
    }

    // Soak Time range filter
    if (
      criteria.soakTime.min !== undefined ||
      criteria.soakTime.max !== undefined
    ) {
      const matches = isInRange(
        specimen.soak_time,
        criteria.soakTime.min,
        criteria.soakTime.max
      );
      if (!applyFilter(matches, criteria.soakTime.mode)) return false;
    }

    // Depth range filter
    if (criteria.depth.min !== undefined || criteria.depth.max !== undefined) {
      const matches = isInRange(
        specimen.depth,
        criteria.depth.min,
        criteria.depth.max
      );
      if (!applyFilter(matches, criteria.depth.mode)) return false;
    }

    // Salinity range filter
    if (
      criteria.salinity.min !== undefined ||
      criteria.salinity.max !== undefined
    ) {
      const matches = isInRange(
        specimen.salinity,
        criteria.salinity.min,
        criteria.salinity.max
      );
      if (!applyFilter(matches, criteria.salinity.mode)) return false;
    }

    // Temperature range filter
    if (
      criteria.temperature.min !== undefined ||
      criteria.temperature.max !== undefined
    ) {
      const matches = isInRange(
        specimen.temperature,
        criteria.temperature.min,
        criteria.temperature.max
      );
      if (!applyFilter(matches, criteria.temperature.mode)) return false;
    }

    // Species filter
    if (criteria.speciesIds.values.length > 0) {
      const matches = specimen.species_id
        ? criteria.speciesIds.values.includes(specimen.species_id)
        : false;
      if (!applyFilter(matches, criteria.speciesIds.mode)) return false;
    }

    // Extended info text search
    if (criteria.extendedInfo.query.trim() !== '') {
      const query = criteria.extendedInfo.query.toLowerCase().trim();
      const matches = specimen.extended_info.toLowerCase().includes(query);
      if (!applyFilter(matches, criteria.extendedInfo.mode)) return false;
    }

    return true;
  });
}
