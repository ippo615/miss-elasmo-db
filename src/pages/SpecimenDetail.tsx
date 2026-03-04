/**
 * Specimen Detail Page
 * Displays full specimen data with all fields organized in card sections,
 * a read-only map, and collector contact information.
 */

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import { ArrowLeft, Loader2, MapPin } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { CollectorInfo } from '../components/CollectorInfo';
import { useSpecimens } from '../hooks/useSpecimens';
import { useCollectorProfiles } from '../hooks/useCollectorProfiles';
import { useSpeciesContext, useAuth } from '../contexts';
import { toTitleCase } from '../lib/utils';

// Import leaflet fix for marker icons
import '../lib/leaflet-fix';

/** Helper to render a labeled value row, returns null when value is empty. */
function Field({ label, value }: { label: string; value: React.ReactNode }) {
  if (value == null || value === '') return null;
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="text-sm">{value}</dd>
    </div>
  );
}

/** Renders a measurement field, skipping zero values. */
function MeasurementField({
  label,
  value,
  unit,
}: {
  label: string;
  value: number;
  unit: string;
}) {
  if (!value) return null;
  return <Field label={label} value={`${value} ${unit}`} />;
}

export function SpecimenDetailPage() {
  const { t } = useTranslation();
  const { specimenId } = useParams<{ specimenId: string }>();
  const { user } = useAuth();
  const { specimens, isLoading, updateSpecimen } = useSpecimens();
  const { getSpeciesById } = useSpeciesContext();

  const specimen = useMemo(
    () => specimens.find((s) => s.id === specimenId) ?? null,
    [specimens, specimenId]
  );

  const speciesData = specimen?.species_id
    ? getSpeciesById(specimen.species_id)
    : null;

  const collectorIds = useMemo(
    () => (specimen ? [specimen.user_id] : []),
    [specimen]
  );
  const { profiles: collectorProfiles } = useCollectorProfiles(
    user ? collectorIds : []
  );

  // --- Loading ---
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-hidden="true" />
        <span className="sr-only">{t('table.loading')}</span>
      </div>
    );
  }

  // --- Not found ---
  if (!specimen) {
    return (
      <div className="space-y-4">
        <Link
          to="/samples"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('nav.samples')}
        </Link>
        <Card>
          <CardHeader>
            <CardTitle>Specimen not found</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              The specimen you are looking for does not exist or has been removed.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const collectorProfile = collectorProfiles.get(specimen.user_id);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          to="/samples"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('nav.samples')}
        </Link>
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-3xl font-bold tracking-tight">
            {speciesData ? toTitleCase(speciesData.common_name) : 'Unknown Species'}
          </h1>
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
              specimen.available
                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
            }`}
          >
            {specimen.available
              ? t('options.availability.available')
              : t('options.availability.unavailable')}
          </span>
        </div>
        {speciesData && (
          <p className="text-muted-foreground italic">
            {speciesData.genus} {speciesData.species}
          </p>
        )}
        {user?.id === specimen.user_id && (
          <Button
            variant="outline"
            size="sm"
            className="mt-2"
            onClick={() =>
              updateSpecimen(specimen.id, { available: !specimen.available })
            }
          >
            {specimen.available
              ? t('specimen.actions.markUnavailable')
              : t('specimen.actions.markAvailable')}
          </Button>
        )}
      </div>

      {/* Biological Data */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t('search.sections.biological')}</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <Field
              label={t('specimen.fields.species')}
              value={speciesData ? toTitleCase(speciesData.common_name) : null}
            />
            <Field
              label={t('specimen.fields.sex')}
              value={specimen.sex ? t(`options.sex.${specimen.sex}`) : null}
            />
            <Field
              label={t('specimen.fields.maturity')}
              value={specimen.maturity ? t(`options.maturity.${specimen.maturity}`) : null}
            />
          </dl>
        </CardContent>
      </Card>

      {/* Physical Measurements */}
      {(specimen.pre_caudal_length > 0 ||
        specimen.fin_length > 0 ||
        specimen.tail_length > 0 ||
        specimen.standard_length > 0 ||
        specimen.girth > 0) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('search.sections.measurements')}</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <MeasurementField
                label={t('specimen.fields.preCaudalLength')}
                value={specimen.pre_caudal_length}
                unit={t('specimen.units.cm')}
              />
              <MeasurementField
                label={t('specimen.fields.finLength')}
                value={specimen.fin_length}
                unit={t('specimen.units.cm')}
              />
              <MeasurementField
                label={t('specimen.fields.tailLength')}
                value={specimen.tail_length}
                unit={t('specimen.units.cm')}
              />
              <MeasurementField
                label={t('specimen.fields.standardLength')}
                value={specimen.standard_length}
                unit={t('specimen.units.cm')}
              />
              <MeasurementField
                label={t('specimen.fields.girth')}
                value={specimen.girth}
                unit={t('specimen.units.cm')}
              />
            </dl>
          </CardContent>
        </Card>
      )}

      {/* Tagging & Location */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t('search.sections.tagging')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <Field
              label={t('specimen.fields.tagType')}
              value={specimen.tag_type ? t(`options.tagType.${specimen.tag_type}`) : null}
            />
            <Field
              label={t('specimen.fields.releaseCondition')}
              value={
                specimen.release_condition
                  ? t(`options.releaseCondition.${specimen.release_condition}`)
                  : null
              }
            />
            <Field
              label={t('specimen.fields.tagLocation')}
              value={
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  {specimen.tag_location_lat.toFixed(4)}, {specimen.tag_location_lng.toFixed(4)}
                </span>
              }
            />
          </dl>

          {/* Read-only map */}
          <div
            className="h-[300px] rounded-lg overflow-hidden border border-input"
            role="img"
            aria-label="Tag location map"
          >
            <MapContainer
              center={[specimen.tag_location_lat, specimen.tag_location_lng]}
              zoom={10}
              className="h-full w-full"
              scrollWheelZoom={false}
              dragging={false}
              zoomControl={false}
              doubleClickZoom={false}
              touchZoom={false}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={[specimen.tag_location_lat, specimen.tag_location_lng]} />
            </MapContainer>
          </div>
        </CardContent>
      </Card>

      {/* Sample Collection */}
      {specimen.sample_type && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('search.sections.samples')}</CardTitle>
          </CardHeader>
          <CardContent>
            <dl>
              <Field
                label={t('specimen.fields.sampleType')}
                value={t(`options.sampleType.${specimen.sample_type}`)}
              />
            </dl>
          </CardContent>
        </Card>
      )}

      {/* Capture Information */}
      {(specimen.hook_time > 0 || specimen.soak_time > 0) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('search.sections.capture')}</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <MeasurementField
                label={t('specimen.fields.hookTime')}
                value={specimen.hook_time}
                unit={t('specimen.units.minutes')}
              />
              <MeasurementField
                label={t('specimen.fields.soakTime')}
                value={specimen.soak_time}
                unit={t('specimen.units.minutes')}
              />
            </dl>
          </CardContent>
        </Card>
      )}

      {/* Environmental Conditions */}
      {(specimen.depth > 0 ||
        specimen.salinity > 0 ||
        specimen.temperature > 0 ||
        specimen.tide) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('search.sections.environmental')}</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <MeasurementField
                label={t('specimen.fields.depth')}
                value={specimen.depth}
                unit={t('specimen.units.meters')}
              />
              <MeasurementField
                label={t('specimen.fields.salinity')}
                value={specimen.salinity}
                unit={t('specimen.units.ppt')}
              />
              <MeasurementField
                label={t('specimen.fields.temperature')}
                value={specimen.temperature}
                unit={t('specimen.units.celsius')}
              />
              <Field
                label={t('specimen.fields.tide')}
                value={specimen.tide ? t(`options.tide.${specimen.tide}`) : null}
              />
            </dl>
          </CardContent>
        </Card>
      )}

      {/* Extended Information / Notes */}
      {specimen.extended_info && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('specimen.fields.extendedInfo')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{specimen.extended_info}</p>
          </CardContent>
        </Card>
      )}

      {/* Collector */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t('samples.collector.label')}</CardTitle>
        </CardHeader>
        <CardContent>
          <CollectorInfo profile={collectorProfile} isLoggedIn={!!user} />
        </CardContent>
      </Card>
    </div>
  );
}
