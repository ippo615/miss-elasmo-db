/**
 * Search Panel Component
 * Main container for all search filters with collapsible sections
 */

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, X, ChevronDown, Filter } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '../ui/Collapsible';
import { FilterSection } from './FilterSection';
import { MultiSelect } from './MultiSelect';
import { RangeInput } from './RangeInput';
import { FilterToggle } from './FilterToggle';
import { cn } from '../../lib/utils';
import type { SpecimenSearchCriteria, FilterMode } from '../../types/search';
import type {
  Sex,
  Maturity,
  TagType,
  ReleaseCondition,
  SampleType,
  Tide,
  Species,
} from '../../types/database';

interface SearchPanelProps {
  criteria: SpecimenSearchCriteria;
  totalCount: number;
  matchCount: number;
  hasFilters: boolean;
  activeFilterCount: number;
  species: Species[];
  onUpdateEnumFilter: <K extends keyof SpecimenSearchCriteria>(
    key: K,
    values: string[]
  ) => void;
  onUpdateEnumMode: <K extends keyof SpecimenSearchCriteria>(
    key: K,
    mode: FilterMode
  ) => void;
  onUpdateRangeFilter: <K extends keyof SpecimenSearchCriteria>(
    key: K,
    min: number | undefined,
    max: number | undefined
  ) => void;
  onUpdateRangeMode: <K extends keyof SpecimenSearchCriteria>(
    key: K,
    mode: FilterMode
  ) => void;
  onUpdateTextFilter: (query: string) => void;
  onUpdateTextMode: (mode: FilterMode) => void;
  onUpdateSpeciesFilter: (speciesIds: number[]) => void;
  onUpdateSpeciesMode: (mode: FilterMode) => void;
  onClearFilters: () => void;
}

export function SearchPanel({
  criteria,
  totalCount,
  matchCount,
  hasFilters,
  activeFilterCount,
  species,
  onUpdateEnumFilter,
  onUpdateEnumMode,
  onUpdateRangeFilter,
  onUpdateRangeMode,
  onUpdateTextFilter,
  onUpdateTextMode,
  onUpdateSpeciesFilter,
  onUpdateSpeciesMode,
  onClearFilters,
}: SearchPanelProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(true);

  // Build option arrays from translations
  const sexOptions = [
    { value: 'male' as Sex, label: t('options.sex.male') },
    { value: 'female' as Sex, label: t('options.sex.female') },
  ];

  const maturityOptions = [
    { value: 'youngOfYear' as Maturity, label: t('options.maturity.youngOfYear') },
    { value: 'immature' as Maturity, label: t('options.maturity.immature') },
    { value: 'mature' as Maturity, label: t('options.maturity.mature') },
  ];

  const tagTypeOptions = [
    { value: 'dart' as TagType, label: t('options.tagType.dart') },
    { value: 'psat' as TagType, label: t('options.tagType.psat') },
    { value: 'acoustic' as TagType, label: t('options.tagType.acoustic') },
  ];

  const releaseConditionOptions = [
    { value: 'excellent' as ReleaseCondition, label: t('options.releaseCondition.excellent') },
    { value: 'good' as ReleaseCondition, label: t('options.releaseCondition.good') },
    { value: 'fair' as ReleaseCondition, label: t('options.releaseCondition.fair') },
    { value: 'poor' as ReleaseCondition, label: t('options.releaseCondition.poor') },
    { value: 'doa' as ReleaseCondition, label: t('options.releaseCondition.doa') },
  ];

  const sampleTypeOptions = [
    { value: 'biopsyFinClipDorsal' as SampleType, label: t('options.sampleType.biopsyFinClipDorsal') },
    { value: 'biopsyFinClipPectoral' as SampleType, label: t('options.sampleType.biopsyFinClipPectoral') },
    { value: 'biopsyFinClipPelvic' as SampleType, label: t('options.sampleType.biopsyFinClipPelvic') },
    { value: 'biopsyGillSnipLeft' as SampleType, label: t('options.sampleType.biopsyGillSnipLeft') },
    { value: 'biopsyGillSnipRight' as SampleType, label: t('options.sampleType.biopsyGillSnipRight') },
    { value: 'biopsyMuscle' as SampleType, label: t('options.sampleType.biopsyMuscle') },
    { value: 'biopsySkin' as SampleType, label: t('options.sampleType.biopsySkin') },
    { value: 'bloodSampleDorsalSinuses' as SampleType, label: t('options.sampleType.bloodSampleDorsalSinuses') },
    { value: 'bloodSampleTail' as SampleType, label: t('options.sampleType.bloodSampleTail') },
    { value: 'swabAnal' as SampleType, label: t('options.sampleType.swabAnal') },
    { value: 'swabGills' as SampleType, label: t('options.sampleType.swabGills') },
    { value: 'swabMouth' as SampleType, label: t('options.sampleType.swabMouth') },
    { value: 'other' as SampleType, label: t('options.sampleType.other') },
  ];

  const tideOptions = [
    { value: 'rising' as Tide, label: t('options.tide.rising') },
    { value: 'falling' as Tide, label: t('options.tide.falling') },
    { value: 'high' as Tide, label: t('options.tide.high') },
    { value: 'low' as Tide, label: t('options.tide.low') },
  ];

  // Build species options from the species prop
  const speciesOptions = species.map((s) => ({
    value: s.id.toString(),
    label: `${s.common_name} (${s.genus} ${s.species})`,
  }));

  // Convert species IDs to strings for MultiSelect
  const selectedSpeciesStrings = criteria.speciesIds.values.map((id) =>
    id.toString()
  );

  // Handle species selection changes (convert strings back to numbers)
  const handleSpeciesChange = (values: string[]) => {
    onUpdateSpeciesFilter(values.map((v) => parseInt(v, 10)));
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="rounded-lg border bg-card shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <CollapsibleTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2 hover:text-primary transition-colors"
              aria-expanded={isOpen}
            >
              <Filter className="h-5 w-5" aria-hidden="true" />
              <span className="font-semibold">{t('search.title')}</span>
              {activeFilterCount > 0 && (
                <span className="px-2 py-0.5 text-xs rounded-full bg-primary text-primary-foreground">
                  {activeFilterCount}
                </span>
              )}
              <ChevronDown
                className={cn(
                  'h-4 w-4 text-muted-foreground transition-transform',
                  isOpen && 'rotate-180'
                )}
                aria-hidden="true"
              />
            </button>
          </CollapsibleTrigger>

          <div className="flex items-center gap-4">
            {/* Match count */}
            <span className="text-sm text-muted-foreground" aria-live="polite">
              {t('search.matchCount', { count: matchCount, total: totalCount })}
            </span>

            {/* Clear filters button */}
            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onClearFilters}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4 mr-1" aria-hidden="true" />
                {t('search.clearAll')}
              </Button>
            )}
          </div>
        </div>

        <CollapsibleContent>
          <div className="p-4 space-y-4">
            {/* Text Search */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  {t('search.sections.text')}
                </span>
                <FilterToggle
                  mode={criteria.extendedInfo.mode}
                  onChange={onUpdateTextMode}
                />
              </div>
              <Input
                placeholder={t('search.placeholders.searchExtendedInfo')}
                value={criteria.extendedInfo.query}
                onChange={(e) => onUpdateTextFilter(e.target.value)}
                icon={<Search className="h-4 w-4" aria-hidden="true" />}
              />
            </div>

            {/* Species Filter */}
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <MultiSelect
                    label={t('search.sections.species')}
                    options={speciesOptions}
                    selected={selectedSpeciesStrings}
                    onChange={handleSpeciesChange}
                    placeholder={t('search.placeholders.selectSpecies')}
                  />
                </div>
                <FilterToggle
                  mode={criteria.speciesIds.mode}
                  onChange={onUpdateSpeciesMode}
                  className="mt-7"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {/* Biological Data Section */}
              <FilterSection
                title={t('search.sections.biological')}
                activeCount={
                  (criteria.sex.values.length > 0 ? 1 : 0) +
                  (criteria.maturity.values.length > 0 ? 1 : 0)
                }
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <MultiSelect
                        label={t('specimen.fields.sex')}
                        options={sexOptions}
                        selected={criteria.sex.values}
                        onChange={(values) =>
                          onUpdateEnumFilter('sex', values)
                        }
                      />
                    </div>
                    <FilterToggle
                      mode={criteria.sex.mode}
                      onChange={(mode) => onUpdateEnumMode('sex', mode)}
                      className="mt-7"
                    />
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <MultiSelect
                        label={t('specimen.fields.maturity')}
                        options={maturityOptions}
                        selected={criteria.maturity.values}
                        onChange={(values) =>
                          onUpdateEnumFilter('maturity', values)
                        }
                      />
                    </div>
                    <FilterToggle
                      mode={criteria.maturity.mode}
                      onChange={(mode) => onUpdateEnumMode('maturity', mode)}
                      className="mt-7"
                    />
                  </div>

                </div>
              </FilterSection>

              {/* Tagging Section */}
              <FilterSection
                title={t('search.sections.tagging')}
                activeCount={
                  (criteria.tagType.values.length > 0 ? 1 : 0) +
                  (criteria.releaseCondition.values.length > 0 ? 1 : 0)
                }
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <MultiSelect
                        label={t('specimen.fields.tagType')}
                        options={tagTypeOptions}
                        selected={criteria.tagType.values}
                        onChange={(values) =>
                          onUpdateEnumFilter('tagType', values)
                        }
                      />
                    </div>
                    <FilterToggle
                      mode={criteria.tagType.mode}
                      onChange={(mode) => onUpdateEnumMode('tagType', mode)}
                      className="mt-7"
                    />
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <MultiSelect
                        label={t('specimen.fields.releaseCondition')}
                        options={releaseConditionOptions}
                        selected={criteria.releaseCondition.values}
                        onChange={(values) =>
                          onUpdateEnumFilter('releaseCondition', values)
                        }
                      />
                    </div>
                    <FilterToggle
                      mode={criteria.releaseCondition.mode}
                      onChange={(mode) =>
                        onUpdateEnumMode('releaseCondition', mode)
                      }
                      className="mt-7"
                    />
                  </div>
                </div>
              </FilterSection>

              {/* Sample Collection Section */}
              <FilterSection
                title={t('search.sections.samples')}
                activeCount={criteria.sampleType.values.length > 0 ? 1 : 0}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <MultiSelect
                      label={t('specimen.fields.sampleType')}
                      options={sampleTypeOptions}
                      selected={criteria.sampleType.values}
                      onChange={(values) =>
                        onUpdateEnumFilter('sampleType', values)
                      }
                    />
                  </div>
                  <FilterToggle
                    mode={criteria.sampleType.mode}
                    onChange={(mode) => onUpdateEnumMode('sampleType', mode)}
                    className="mt-7"
                  />
                </div>
              </FilterSection>

              {/* Environmental Section */}
              <FilterSection
                title={t('search.sections.environmental')}
                activeCount={
                  (criteria.tide.values.length > 0 ? 1 : 0) +
                  (criteria.depth.min !== undefined ||
                  criteria.depth.max !== undefined
                    ? 1
                    : 0) +
                  (criteria.salinity.min !== undefined ||
                  criteria.salinity.max !== undefined
                    ? 1
                    : 0) +
                  (criteria.temperature.min !== undefined ||
                  criteria.temperature.max !== undefined
                    ? 1
                    : 0)
                }
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <MultiSelect
                        label={t('specimen.fields.tide')}
                        options={tideOptions}
                        selected={criteria.tide.values}
                        onChange={(values) =>
                          onUpdateEnumFilter('tide', values)
                        }
                      />
                    </div>
                    <FilterToggle
                      mode={criteria.tide.mode}
                      onChange={(mode) => onUpdateEnumMode('tide', mode)}
                      className="mt-7"
                    />
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <RangeInput
                        label={t('specimen.fields.depth')}
                        unit={t('specimen.units.meters')}
                        min={criteria.depth.min}
                        max={criteria.depth.max}
                        onMinChange={(min) =>
                          onUpdateRangeFilter('depth', min, criteria.depth.max)
                        }
                        onMaxChange={(max) =>
                          onUpdateRangeFilter('depth', criteria.depth.min, max)
                        }
                      />
                    </div>
                    <FilterToggle
                      mode={criteria.depth.mode}
                      onChange={(mode) => onUpdateRangeMode('depth', mode)}
                      className="mt-7"
                    />
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <RangeInput
                        label={t('specimen.fields.salinity')}
                        unit={t('specimen.units.ppt')}
                        min={criteria.salinity.min}
                        max={criteria.salinity.max}
                        onMinChange={(min) =>
                          onUpdateRangeFilter(
                            'salinity',
                            min,
                            criteria.salinity.max
                          )
                        }
                        onMaxChange={(max) =>
                          onUpdateRangeFilter(
                            'salinity',
                            criteria.salinity.min,
                            max
                          )
                        }
                      />
                    </div>
                    <FilterToggle
                      mode={criteria.salinity.mode}
                      onChange={(mode) => onUpdateRangeMode('salinity', mode)}
                      className="mt-7"
                    />
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <RangeInput
                        label={t('specimen.fields.temperature')}
                        unit={t('specimen.units.celsius')}
                        min={criteria.temperature.min}
                        max={criteria.temperature.max}
                        onMinChange={(min) =>
                          onUpdateRangeFilter(
                            'temperature',
                            min,
                            criteria.temperature.max
                          )
                        }
                        onMaxChange={(max) =>
                          onUpdateRangeFilter(
                            'temperature',
                            criteria.temperature.min,
                            max
                          )
                        }
                      />
                    </div>
                    <FilterToggle
                      mode={criteria.temperature.mode}
                      onChange={(mode) =>
                        onUpdateRangeMode('temperature', mode)
                      }
                      className="mt-7"
                    />
                  </div>
                </div>
              </FilterSection>

              {/* Physical Measurements Section */}
              <FilterSection
                title={t('search.sections.measurements')}
                activeCount={
                  (criteria.preCaudalLength.min !== undefined ||
                  criteria.preCaudalLength.max !== undefined
                    ? 1
                    : 0) +
                  (criteria.finLength.min !== undefined ||
                  criteria.finLength.max !== undefined
                    ? 1
                    : 0) +
                  (criteria.tailLength.min !== undefined ||
                  criteria.tailLength.max !== undefined
                    ? 1
                    : 0) +
                  (criteria.standardLength.min !== undefined ||
                  criteria.standardLength.max !== undefined
                    ? 1
                    : 0) +
                  (criteria.girth.min !== undefined ||
                  criteria.girth.max !== undefined
                    ? 1
                    : 0)
                }
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <RangeInput
                        label={t('specimen.fields.preCaudalLength')}
                        unit={t('specimen.units.cm')}
                        min={criteria.preCaudalLength.min}
                        max={criteria.preCaudalLength.max}
                        onMinChange={(min) =>
                          onUpdateRangeFilter(
                            'preCaudalLength',
                            min,
                            criteria.preCaudalLength.max
                          )
                        }
                        onMaxChange={(max) =>
                          onUpdateRangeFilter(
                            'preCaudalLength',
                            criteria.preCaudalLength.min,
                            max
                          )
                        }
                      />
                    </div>
                    <FilterToggle
                      mode={criteria.preCaudalLength.mode}
                      onChange={(mode) =>
                        onUpdateRangeMode('preCaudalLength', mode)
                      }
                      className="mt-7"
                    />
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <RangeInput
                        label={t('specimen.fields.finLength')}
                        unit={t('specimen.units.cm')}
                        min={criteria.finLength.min}
                        max={criteria.finLength.max}
                        onMinChange={(min) =>
                          onUpdateRangeFilter(
                            'finLength',
                            min,
                            criteria.finLength.max
                          )
                        }
                        onMaxChange={(max) =>
                          onUpdateRangeFilter(
                            'finLength',
                            criteria.finLength.min,
                            max
                          )
                        }
                      />
                    </div>
                    <FilterToggle
                      mode={criteria.finLength.mode}
                      onChange={(mode) => onUpdateRangeMode('finLength', mode)}
                      className="mt-7"
                    />
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <RangeInput
                        label={t('specimen.fields.tailLength')}
                        unit={t('specimen.units.cm')}
                        min={criteria.tailLength.min}
                        max={criteria.tailLength.max}
                        onMinChange={(min) =>
                          onUpdateRangeFilter(
                            'tailLength',
                            min,
                            criteria.tailLength.max
                          )
                        }
                        onMaxChange={(max) =>
                          onUpdateRangeFilter(
                            'tailLength',
                            criteria.tailLength.min,
                            max
                          )
                        }
                      />
                    </div>
                    <FilterToggle
                      mode={criteria.tailLength.mode}
                      onChange={(mode) => onUpdateRangeMode('tailLength', mode)}
                      className="mt-7"
                    />
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <RangeInput
                        label={t('specimen.fields.standardLength')}
                        unit={t('specimen.units.cm')}
                        min={criteria.standardLength.min}
                        max={criteria.standardLength.max}
                        onMinChange={(min) =>
                          onUpdateRangeFilter(
                            'standardLength',
                            min,
                            criteria.standardLength.max
                          )
                        }
                        onMaxChange={(max) =>
                          onUpdateRangeFilter(
                            'standardLength',
                            criteria.standardLength.min,
                            max
                          )
                        }
                      />
                    </div>
                    <FilterToggle
                      mode={criteria.standardLength.mode}
                      onChange={(mode) =>
                        onUpdateRangeMode('standardLength', mode)
                      }
                      className="mt-7"
                    />
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <RangeInput
                        label={t('specimen.fields.girth')}
                        unit={t('specimen.units.cm')}
                        min={criteria.girth.min}
                        max={criteria.girth.max}
                        onMinChange={(min) =>
                          onUpdateRangeFilter('girth', min, criteria.girth.max)
                        }
                        onMaxChange={(max) =>
                          onUpdateRangeFilter('girth', criteria.girth.min, max)
                        }
                      />
                    </div>
                    <FilterToggle
                      mode={criteria.girth.mode}
                      onChange={(mode) => onUpdateRangeMode('girth', mode)}
                      className="mt-7"
                    />
                  </div>
                </div>
              </FilterSection>

              {/* Capture Information Section */}
              <FilterSection
                title={t('search.sections.capture')}
                activeCount={
                  (criteria.hookTime.min !== undefined ||
                  criteria.hookTime.max !== undefined
                    ? 1
                    : 0) +
                  (criteria.soakTime.min !== undefined ||
                  criteria.soakTime.max !== undefined
                    ? 1
                    : 0)
                }
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <RangeInput
                        label={t('specimen.fields.hookTime')}
                        unit={t('specimen.units.minutes')}
                        min={criteria.hookTime.min}
                        max={criteria.hookTime.max}
                        onMinChange={(min) =>
                          onUpdateRangeFilter(
                            'hookTime',
                            min,
                            criteria.hookTime.max
                          )
                        }
                        onMaxChange={(max) =>
                          onUpdateRangeFilter(
                            'hookTime',
                            criteria.hookTime.min,
                            max
                          )
                        }
                      />
                    </div>
                    <FilterToggle
                      mode={criteria.hookTime.mode}
                      onChange={(mode) => onUpdateRangeMode('hookTime', mode)}
                      className="mt-7"
                    />
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <RangeInput
                        label={t('specimen.fields.soakTime')}
                        unit={t('specimen.units.minutes')}
                        min={criteria.soakTime.min}
                        max={criteria.soakTime.max}
                        onMinChange={(min) =>
                          onUpdateRangeFilter(
                            'soakTime',
                            min,
                            criteria.soakTime.max
                          )
                        }
                        onMaxChange={(max) =>
                          onUpdateRangeFilter(
                            'soakTime',
                            criteria.soakTime.min,
                            max
                          )
                        }
                      />
                    </div>
                    <FilterToggle
                      mode={criteria.soakTime.mode}
                      onChange={(mode) => onUpdateRangeMode('soakTime', mode)}
                      className="mt-7"
                    />
                  </div>
                </div>
              </FilterSection>
            </div>
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
