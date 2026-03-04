/**
 * Samples List Page
 * Displays all shark specimen samples with search, filtering, and actions
 */

import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Loader2, AlertCircle, Trash2, MapPin, User, Mail, Phone, Building, Lock } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { SearchPanel } from '../components/search/SearchPanel';
import { useSpecimenSearch } from '../hooks/useSpecimenSearch';
import { useCollectorProfiles } from '../hooks/useCollectorProfiles';
import { useSpeciesContext, useAuth } from '../contexts';
import { isMockMode } from '../lib/mock-data';
import { toTitleCase } from '../lib/utils';
import type { ScientistProfile, ProfileVisibility } from '../types/database';

/** Renders the public contact snippet for a collector. */
function CollectorInfo({
  profile,
  isLoggedIn,
}: {
  profile: ScientistProfile | undefined;
  isLoggedIn: boolean;
}) {
  const { t } = useTranslation();

  if (!isLoggedIn) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground italic">
        <Lock className="h-3 w-3 flex-shrink-0" aria-hidden="true" />
        {t('samples.collector.signInToView')}
      </div>
    );
  }

  if (!profile) return null;

  const vis = (profile.visibility ?? {}) as ProfileVisibility;

  // Collect visible contact fields
  const parts: { icon: React.ReactNode; text: string }[] = [];

  if (vis.name && profile.name) {
    parts.push({
      icon: <User className="h-3 w-3 flex-shrink-0" aria-hidden="true" />,
      text: profile.name,
    });
  }

  if (vis.institution && profile.institution) {
    parts.push({
      icon: <Building className="h-3 w-3 flex-shrink-0" aria-hidden="true" />,
      text: profile.institution,
    });
  }

  if (vis.email && profile.email) {
    parts.push({
      icon: <Mail className="h-3 w-3 flex-shrink-0" aria-hidden="true" />,
      text: profile.email,
    });
  }

  if (vis.phone && profile.phone) {
    parts.push({
      icon: <Phone className="h-3 w-3 flex-shrink-0" aria-hidden="true" />,
      text: profile.phone,
    });
  }

  const hasDirectContact = !!(vis.email && profile.email) || !!(vis.phone && profile.phone);

  if (parts.length === 0) {
    return (
      <div className="text-xs text-muted-foreground italic">
        {t('samples.collector.noPublicInfo')}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
      {parts.map((p, i) => (
        <span key={i} className="inline-flex items-center gap-1">
          {p.icon}
          {p.text}
        </span>
      ))}
      {!hasDirectContact && (
        <span className="italic">{t('samples.collector.noDirectContact')}</span>
      )}
    </div>
  );
}

export function SamplesPage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const {
    filteredSpecimens,
    totalCount,
    matchCount,
    isLoading,
    error,
    criteria,
    hasFilters,
    activeFilterCount,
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
  } = useSpecimenSearch();
  const { species, getSpeciesById } = useSpeciesContext();

  // Collect user IDs from visible specimens and fetch their profiles
  const collectorIds = useMemo(
    () => filteredSpecimens.map((s) => s.user_id),
    [filteredSpecimens]
  );
  const { profiles: collectorProfiles } = useCollectorProfiles(
    user ? collectorIds : [] // only fetch when logged in
  );

  // Apply species filter from URL parameter
  useEffect(() => {
    const speciesParam = searchParams.get('species');
    if (speciesParam) {
      const speciesId = parseInt(speciesParam, 10);
      if (!isNaN(speciesId)) {
        updateSpeciesFilter([speciesId]);
        // Clear the URL param after applying to keep URL clean
        setSearchParams({}, { replace: true });
      }
    }
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this specimen?')) {
      await deleteSpecimen(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {t('nav.samples')}
          </h1>
          <p className="text-muted-foreground">
            View and manage shark specimen samples
          </p>
        </div>
        <Button asChild>
          <Link to="/samples/new">
            <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
            {t('specimen.new')}
          </Link>
        </Button>
      </div>

      {/* Mock mode banner */}
      {isMockMode() && (
        <div
          className="flex items-center gap-3 rounded-lg bg-amber-50/50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 p-4"
          role="alert"
        >
          <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0" aria-hidden="true" />
          <div className="text-sm">
            <p className="font-medium text-amber-800 dark:text-amber-200">
              Demo Mode
            </p>
            <p className="text-amber-700 dark:text-amber-300">
              Running with mock data. Configure Supabase to persist data.
            </p>
          </div>
        </div>
      )}

      {/* Search Panel */}
      <SearchPanel
        criteria={criteria}
        totalCount={totalCount}
        matchCount={matchCount}
        hasFilters={hasFilters}
        activeFilterCount={activeFilterCount}
        species={species}
        onUpdateEnumFilter={updateEnumFilter}
        onUpdateEnumMode={updateEnumMode}
        onUpdateRangeFilter={updateRangeFilter}
        onUpdateRangeMode={updateRangeMode}
        onUpdateTextFilter={updateTextFilter}
        onUpdateTextMode={updateTextMode}
        onUpdateSpeciesFilter={updateSpeciesFilter}
        onUpdateSpeciesMode={updateSpeciesMode}
        onClearFilters={clearFilters}
      />

      {/* Error state */}
      {error && (
        <div
          className="flex items-center gap-3 rounded-lg bg-destructive/10 border border-destructive/20 p-4"
          role="alert"
        >
          <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0" aria-hidden="true" />
          <p className="text-sm text-destructive">{error.message}</p>
        </div>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-hidden="true" />
          <span className="sr-only">{t('table.loading')}</span>
        </div>
      )}

      {/* Empty state - no specimens at all */}
      {!isLoading && totalCount === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t('table.noData')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              No samples have been recorded yet. Create your first sample to get
              started.
            </p>
            <Button className="mt-4" asChild>
              <Link to="/samples/new">
                <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
                {t('specimen.new')}
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* No matches state - specimens exist but filters exclude all */}
      {!isLoading && totalCount > 0 && matchCount === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t('search.noMatches')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              {t('search.noMatchesDescription')}
            </p>
            <Button className="mt-4" variant="outline" onClick={clearFilters}>
              {t('search.clearAll')}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Specimens list */}
      {!isLoading && filteredSpecimens.length > 0 && (
        <div className="grid gap-4">
          {filteredSpecimens.map((specimen) => {
            const speciesData = specimen.species_id ? getSpeciesById(specimen.species_id) : null;
            const collectorProfile = collectorProfiles.get(specimen.user_id);

            return (
              <Card key={specimen.id}>
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1 flex-1 min-w-0">
                      <h3 className="font-semibold">
                        {speciesData ? toTitleCase(speciesData.common_name) : 'Unknown Species'}
                      </h3>
                      {speciesData && (
                        <p className="text-sm text-muted-foreground">
                          {speciesData.genus} {speciesData.species}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-2 text-xs">
                        {specimen.sex && (
                          <span className="bg-secondary px-2 py-1 rounded">
                            {t(`options.sex.${specimen.sex}`)}
                          </span>
                        )}
                        {specimen.maturity && (
                          <span className="bg-secondary px-2 py-1 rounded">
                            {t(`options.maturity.${specimen.maturity}`)}
                          </span>
                        )}
                        {specimen.sample_type && (
                          <span className="bg-secondary px-2 py-1 rounded">
                            {t(`options.sampleType.${specimen.sample_type}`)}
                          </span>
                        )}
                      </div>

                      {/* Collector contact info */}
                      <div className="pt-1.5 border-t border-border/50 mt-2">
                        <span className="text-xs font-medium text-muted-foreground">
                          {t('samples.collector.label')}
                        </span>
                        <CollectorInfo
                          profile={collectorProfile}
                          isLoggedIn={!!user}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      {/* Measurements */}
                      <div className="text-sm text-muted-foreground">
                        {specimen.standard_length > 0 && (
                          <span>{specimen.standard_length} cm</span>
                        )}
                      </div>

                      {/* Location */}
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        <span>
                          {specimen.tag_location_lat.toFixed(2)}, {specimen.tag_location_lng.toFixed(2)}
                        </span>
                      </div>

                      {/* Date */}
                      <div className="text-sm text-muted-foreground">
                        {new Date(specimen.created_at).toLocaleDateString()}
                      </div>

                      {/* Actions */}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(specimen.id)}
                        aria-label="Delete specimen"
                      >
                        <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
