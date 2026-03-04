/**
 * Shark Specimen Data Entry Form
 * Comprehensive form for collecting shark specimen data
 * Based on DATA_COLLECTION_FORM_SPEC.md
 */

import { useState, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { Save, X, Search, ChevronDown } from 'lucide-react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Label } from './ui/Label';
import { Textarea } from './ui/Textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/Select';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { LocationInput, DEFAULT_LOCATION } from './LocationInput';
import { useSpeciesContext } from '../contexts';
import { cn, toTitleCase } from '../lib/utils';
import type {
  SharkSpecimenFormData,
  Sex,
  Maturity,
  TagType,
  ReleaseCondition,
  SampleType,
  Tide,
  Species,
} from '../types/database';

// Form validation schema
const specimenSchema = z.object({
  species: z.number().nullable(),
  sex: z.enum(['male', 'female']).nullable(),
  maturity: z.enum(['youngOfYear', 'immature', 'mature']).nullable(),
  tagType: z.enum(['dart', 'psat', 'acoustic']).nullable(),
  releaseCondition: z.enum(['excellent', 'good', 'fair', 'poor', 'doa']).nullable(),
  sampleType: z.enum([
    'biopsyFinClipDorsal', 'biopsyFinClipPectoral', 'biopsyFinClipPelvic',
    'biopsyGillSnipLeft', 'biopsyGillSnipRight', 'biopsyMuscle', 'biopsySkin',
    'bloodSampleDorsalSinuses', 'bloodSampleTail',
    'swabAnal', 'swabGills', 'swabMouth', 'other'
  ]).nullable(),
  preCaudalLength: z.number().min(0),
  finLength: z.number().min(0),
  tailLength: z.number().min(0),
  standardLength: z.number().min(0),
  girth: z.number().min(0),
  hookTime: z.number().min(0),
  soakTime: z.number().min(0),
  depth: z.number().min(0),
  salinity: z.number().min(0),
  temperature: z.number(),
  tide: z.enum(['rising', 'falling', 'high', 'low']).nullable(),
  tagLocation: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
  extendedInfo: z.string().max(5000, 'Extended info must be 5000 characters or less'),
});

// Default form values
const defaultValues: SharkSpecimenFormData = {
  species: null,
  sex: null,
  maturity: null,
  tagType: null,
  releaseCondition: null,
  sampleType: null,
  preCaudalLength: 0,
  finLength: 0,
  tailLength: 0,
  standardLength: 0,
  girth: 0,
  hookTime: 0,
  soakTime: 0,
  depth: 0,
  salinity: 0,
  temperature: 0,
  tide: null,
  tagLocation: DEFAULT_LOCATION,
  extendedInfo: '',
};

// Dropdown options
const sexOptions: Sex[] = ['male', 'female'];
const maturityOptions: Maturity[] = ['youngOfYear', 'immature', 'mature'];
const tagTypeOptions: TagType[] = ['dart', 'psat', 'acoustic'];
const releaseConditionOptions: ReleaseCondition[] = ['excellent', 'good', 'fair', 'poor', 'doa'];
const sampleTypeOptions: SampleType[] = [
  'biopsyFinClipDorsal', 'biopsyFinClipPectoral', 'biopsyFinClipPelvic',
  'biopsyGillSnipLeft', 'biopsyGillSnipRight', 'biopsyMuscle', 'biopsySkin',
  'bloodSampleDorsalSinuses', 'bloodSampleTail',
  'swabAnal', 'swabGills', 'swabMouth', 'other'
];
const tideOptions: Tide[] = ['rising', 'falling', 'high', 'low'];

interface SpecimenFormProps {
  initialData?: SharkSpecimenFormData;
  onSubmit: (data: SharkSpecimenFormData) => Promise<void>;
  onCancel?: () => void;
  isEditing?: boolean;
}

// Species autocomplete component
function SpeciesSelect({
  value,
  onChange,
  species,
  isLoading,
}: {
  value: number | null;
  onChange: (value: number | null) => void;
  species: Species[];
  isLoading: boolean;
}) {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const filteredSpecies = useMemo(() => {
    if (!searchQuery.trim()) return species;
    const query = searchQuery.toLowerCase();
    return species.filter(s =>
      s.common_name.toLowerCase().includes(query) ||
      `${s.order} ${s.family} ${s.genus} ${s.species}`.toLowerCase().includes(query)
    );
  }, [species, searchQuery]);

  const selectedSpecies = useMemo(() => {
    return species.find(s => s.id === value);
  }, [species, value]);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background',
          'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
          'disabled:cursor-not-allowed disabled:opacity-50'
        )}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        {selectedSpecies ? (
          <div className="flex flex-col items-start text-left">
            <span className="font-medium">{toTitleCase(selectedSpecies.common_name)}</span>
            <span className="text-xs text-muted-foreground italic">
              {toTitleCase(selectedSpecies.species)}
            </span>
          </div>
        ) : (
          <span className="text-muted-foreground">{t('specimen.fields.species')}</span>
        )}
        <ChevronDown className="h-4 w-4 opacity-50" aria-hidden="true" />
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover shadow-lg">
          <div className="p-2 border-b">
            <Input
              placeholder={t('species.search')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              icon={<Search className="h-4 w-4" aria-hidden="true" />}
              autoFocus
            />
          </div>
          <div className="max-h-[300px] overflow-y-auto p-1" role="listbox">
            {isLoading ? (
              <div className="p-4 text-center text-sm text-muted-foreground">
                {t('table.loading')}
              </div>
            ) : filteredSpecies.length === 0 ? (
              <div className="p-4 text-center text-sm text-muted-foreground">
                {t('table.noData')}
              </div>
            ) : (
              <>
                {value && (
                  <button
                    type="button"
                    className="w-full px-3 py-2 text-left text-sm text-muted-foreground hover:bg-accent rounded-sm"
                    onClick={() => {
                      onChange(null);
                      setIsOpen(false);
                      setSearchQuery('');
                    }}
                  >
                    {t('form.clear')}
                  </button>
                )}
                {filteredSpecies.slice(0, 50).map((s) => (
                  <button
                    type="button"
                    key={s.id}
                    className={cn(
                      'w-full px-3 py-2 text-left rounded-sm',
                      'hover:bg-accent focus:bg-accent focus:outline-none',
                      value === s.id && 'bg-accent'
                    )}
                    onClick={() => {
                      onChange(s.id);
                      setIsOpen(false);
                      setSearchQuery('');
                    }}
                    role="option"
                    aria-selected={value === s.id}
                  >
                    <div className="font-medium">{toTitleCase(s.common_name)}</div>
                    <div className="text-xs text-muted-foreground italic">
                      {toTitleCase(s.species)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {toTitleCase(s.order)} &bull; {toTitleCase(s.family)}
                    </div>
                  </button>
                ))}
                {filteredSpecies.length > 50 && (
                  <div className="px-3 py-2 text-xs text-muted-foreground text-center border-t">
                    Showing 50 of {filteredSpecies.length} results. Type to narrow search.
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Close dropdown when clicking outside */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setIsOpen(false);
            setSearchQuery('');
          }}
        />
      )}
    </div>
  );
}

// Number input field component
function NumberField({
  id,
  label,
  unit,
  value,
  onChange,
  error,
}: {
  id: string;
  label: string;
  unit: string;
  value: number;
  onChange: (value: number) => void;
  error?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        {label} <span className="text-muted-foreground">({unit})</span>
      </Label>
      <Input
        id={id}
        type="number"
        inputMode="decimal"
        step="0.1"
        min="0"
        value={value || ''}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        error={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export function SpecimenForm({
  initialData,
  onSubmit,
  onCancel,
  isEditing = false,
}: SpecimenFormProps) {
  const { t } = useTranslation();
  const { species } = useSpeciesContext();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<SharkSpecimenFormData>({
    resolver: zodResolver(specimenSchema),
    defaultValues: initialData || defaultValues,
  });

  const handleFormSubmit = async (data: SharkSpecimenFormData) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
      if (!isEditing) {
        reset(defaultValues);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-8">
      {/* Biological Data Section */}
      <Card>
        <CardHeader>
          <CardTitle>Biological Data</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Species */}
          <div className="space-y-2">
            <Label>{t('specimen.fields.species')}</Label>
            <Controller
              name="species"
              control={control}
              render={({ field }) => (
                <SpeciesSelect
                  value={field.value}
                  onChange={field.onChange}
                  species={species}
                  isLoading={false}
                />
              )}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Sex */}
            <div className="space-y-2">
              <Label htmlFor="sex">{t('specimen.fields.sex')}</Label>
              <Controller
                name="sex"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value || ''}
                    onValueChange={(v) => field.onChange(v || null)}
                  >
                    <SelectTrigger id="sex">
                      <SelectValue placeholder={t('specimen.fields.sex')} />
                    </SelectTrigger>
                    <SelectContent>
                      {sexOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                          {t(`options.sex.${option}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            {/* Maturity */}
            <div className="space-y-2">
              <Label htmlFor="maturity">{t('specimen.fields.maturity')}</Label>
              <Controller
                name="maturity"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value || ''}
                    onValueChange={(v) => field.onChange(v || null)}
                  >
                    <SelectTrigger id="maturity">
                      <SelectValue placeholder={t('specimen.fields.maturity')} />
                    </SelectTrigger>
                    <SelectContent>
                      {maturityOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                          {t(`options.maturity.${option}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tagging Information Section */}
      <Card>
        <CardHeader>
          <CardTitle>Tagging Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Tag Type */}
            <div className="space-y-2">
              <Label htmlFor="tagType">{t('specimen.fields.tagType')}</Label>
              <Controller
                name="tagType"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value || ''}
                    onValueChange={(v) => field.onChange(v || null)}
                  >
                    <SelectTrigger id="tagType">
                      <SelectValue placeholder={t('specimen.fields.tagType')} />
                    </SelectTrigger>
                    <SelectContent>
                      {tagTypeOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                          {t(`options.tagType.${option}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            {/* Release Condition */}
            <div className="space-y-2">
              <Label htmlFor="releaseCondition">{t('specimen.fields.releaseCondition')}</Label>
              <Controller
                name="releaseCondition"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value || ''}
                    onValueChange={(v) => field.onChange(v || null)}
                  >
                    <SelectTrigger id="releaseCondition">
                      <SelectValue placeholder={t('specimen.fields.releaseCondition')} />
                    </SelectTrigger>
                    <SelectContent>
                      {releaseConditionOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                          {t(`options.releaseCondition.${option}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          {/* Tag Location */}
          <div className="space-y-2">
            <Label>{t('specimen.fields.tagLocation')}</Label>
            <Controller
              name="tagLocation"
              control={control}
              render={({ field }) => (
                <LocationInput
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
        </CardContent>
      </Card>

      {/* Sample Collection Section */}
      <Card>
        <CardHeader>
          <CardTitle>Sample Collection</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="sampleType">{t('specimen.fields.sampleType')}</Label>
            <Controller
              name="sampleType"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value || ''}
                  onValueChange={(v) => field.onChange(v || null)}
                >
                  <SelectTrigger id="sampleType">
                    <SelectValue placeholder={t('specimen.fields.sampleType')} />
                  </SelectTrigger>
                  <SelectContent>
                    {sampleTypeOptions.map((option) => (
                      <SelectItem key={option} value={option}>
                        {t(`options.sampleType.${option}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        </CardContent>
      </Card>

      {/* Physical Measurements Section */}
      <Card>
        <CardHeader>
          <CardTitle>Physical Measurements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Controller
              name="preCaudalLength"
              control={control}
              render={({ field }) => (
                <NumberField
                  id="preCaudalLength"
                  label={t('specimen.fields.preCaudalLength')}
                  unit={t('specimen.units.cm')}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.preCaudalLength?.message}
                />
              )}
            />
            <Controller
              name="finLength"
              control={control}
              render={({ field }) => (
                <NumberField
                  id="finLength"
                  label={t('specimen.fields.finLength')}
                  unit={t('specimen.units.cm')}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.finLength?.message}
                />
              )}
            />
            <Controller
              name="tailLength"
              control={control}
              render={({ field }) => (
                <NumberField
                  id="tailLength"
                  label={t('specimen.fields.tailLength')}
                  unit={t('specimen.units.cm')}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.tailLength?.message}
                />
              )}
            />
            <Controller
              name="standardLength"
              control={control}
              render={({ field }) => (
                <NumberField
                  id="standardLength"
                  label={t('specimen.fields.standardLength')}
                  unit={t('specimen.units.cm')}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.standardLength?.message}
                />
              )}
            />
            <Controller
              name="girth"
              control={control}
              render={({ field }) => (
                <NumberField
                  id="girth"
                  label={t('specimen.fields.girth')}
                  unit={t('specimen.units.cm')}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.girth?.message}
                />
              )}
            />
          </div>
        </CardContent>
      </Card>

      {/* Capture Information Section */}
      <Card>
        <CardHeader>
          <CardTitle>Capture Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Controller
              name="hookTime"
              control={control}
              render={({ field }) => (
                <NumberField
                  id="hookTime"
                  label={t('specimen.fields.hookTime')}
                  unit={t('specimen.units.minutes')}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.hookTime?.message}
                />
              )}
            />
            <Controller
              name="soakTime"
              control={control}
              render={({ field }) => (
                <NumberField
                  id="soakTime"
                  label={t('specimen.fields.soakTime')}
                  unit={t('specimen.units.minutes')}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.soakTime?.message}
                />
              )}
            />
          </div>
        </CardContent>
      </Card>

      {/* Environmental Conditions Section */}
      <Card>
        <CardHeader>
          <CardTitle>Environmental Conditions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Controller
              name="depth"
              control={control}
              render={({ field }) => (
                <NumberField
                  id="depth"
                  label={t('specimen.fields.depth')}
                  unit={t('specimen.units.meters')}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.depth?.message}
                />
              )}
            />
            <Controller
              name="salinity"
              control={control}
              render={({ field }) => (
                <NumberField
                  id="salinity"
                  label={t('specimen.fields.salinity')}
                  unit={t('specimen.units.ppt')}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.salinity?.message}
                />
              )}
            />
            <Controller
              name="temperature"
              control={control}
              render={({ field }) => (
                <NumberField
                  id="temperature"
                  label={t('specimen.fields.temperature')}
                  unit={t('specimen.units.celsius')}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.temperature?.message}
                />
              )}
            />
            <div className="space-y-2">
              <Label htmlFor="tide">{t('specimen.fields.tide')}</Label>
              <Controller
                name="tide"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value || ''}
                    onValueChange={(v) => field.onChange(v || null)}
                  >
                    <SelectTrigger id="tide">
                      <SelectValue placeholder={t('specimen.fields.tide')} />
                    </SelectTrigger>
                    <SelectContent>
                      {tideOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                          {t(`options.tide.${option}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Extended Information Section */}
      <Card>
        <CardHeader>
          <CardTitle>{t('specimen.fields.extendedInfo')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Controller
            name="extendedInfo"
            control={control}
            render={({ field }) => (
              <div className="space-y-2">
                <Textarea
                  id="extendedInfo"
                  placeholder={t('specimen.hints.extendedInfo')}
                  rows={4}
                  {...field}
                  aria-describedby="extendedInfo-hint"
                />
                <p id="extendedInfo-hint" className="text-sm text-muted-foreground">
                  {t('specimen.hints.extendedInfo')}
                </p>
              </div>
            )}
          />
        </CardContent>
      </Card>

      {/* Form Actions */}
      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-4">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            <X className="mr-2 h-4 w-4" aria-hidden="true" />
            {t('form.cancel')}
          </Button>
        )}
        <Button type="submit" loading={isSubmitting}>
          <Save className="mr-2 h-4 w-4" aria-hidden="true" />
          {isSubmitting ? t('form.saving') : t('form.save')}
        </Button>
      </div>
    </form>
  );
}
