/**
 * Species Page
 * Displays the full shark species taxonomy database with search
 */

import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Search, Loader2 } from 'lucide-react';
import { Input } from '../components/ui/Input';
import { useSpecies } from '../hooks/useSpecies';
import { useSpecimens } from '../hooks/useSpecimens';
import { toTitleCase } from '../lib/utils';

export function SpeciesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { species, isLoading } = useSpecies();
  const { specimens } = useSpecimens();
  const [searchQuery, setSearchQuery] = useState('');

  // Calculate sample counts per species
  const sampleCountsBySpecies = useMemo(() => {
    const counts: Record<number, number> = {};
    for (const specimen of specimens) {
      if (specimen.species_id) {
        counts[specimen.species_id] = (counts[specimen.species_id] || 0) + 1;
      }
    }
    return counts;
  }, [specimens]);

  const handleSpeciesClick = (speciesId: number) => {
    navigate(`/samples?species=${speciesId}`);
  };

  const filteredSpecies = useMemo(() => {
    if (!searchQuery.trim()) return species;

    const query = searchQuery.toLowerCase();
    return species.filter(s =>
      s.common_name.toLowerCase().includes(query) ||
      s.species.toLowerCase().includes(query) ||
      s.order.toLowerCase().includes(query) ||
      s.family.toLowerCase().includes(query) ||
      s.genus.toLowerCase().includes(query)
    );
  }, [species, searchQuery]);

  // Group species by order for better organization
  const groupedSpecies = useMemo(() => {
    const groups: Record<string, typeof species> = {};
    for (const s of filteredSpecies) {
      const order = toTitleCase(s.order);
      if (!groups[order]) {
        groups[order] = [];
      }
      groups[order].push(s);
    }
    return groups;
  }, [filteredSpecies]);

  const orderNames = Object.keys(groupedSpecies).sort();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          {t('species.title')}
        </h1>
        <p className="text-muted-foreground">
          {species.length.toLocaleString()} species in the database
        </p>
      </div>

      {/* Search */}
      <div className="max-w-md">
        <Input
          placeholder={t('species.search')}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          icon={<Search className="h-4 w-4" aria-hidden="true" />}
          aria-label={t('species.search')}
        />
      </div>

      {/* Results count */}
      {searchQuery && (
        <p className="text-sm text-muted-foreground">
          Found {filteredSpecies.length.toLocaleString()} species matching "{searchQuery}"
        </p>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-hidden="true" />
          <span className="sr-only">{t('table.loading')}</span>
        </div>
      )}

      {/* Species list grouped by order */}
      {!isLoading && (
        <div className="space-y-8">
          {orderNames.map((order) => (
            <section key={order} aria-labelledby={`order-${order}`}>
              <h2
                id={`order-${order}`}
                className="text-xl font-semibold mb-4 pb-2 border-b"
              >
                {order}
                <span className="text-sm font-normal text-muted-foreground ml-2">
                  ({groupedSpecies[order].length} species)
                </span>
              </h2>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {groupedSpecies[order].map((s) => {
                  const sampleCount = sampleCountsBySpecies[s.id] || 0;
                  return (
                    <button
                      key={s.id}
                      onClick={() => handleSpeciesClick(s.id)}
                      className="p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors text-left cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <div className="font-medium">
                          {toTitleCase(s.common_name)}
                        </div>
                        {sampleCount > 0 && (
                          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                            {sampleCount} {sampleCount === 1 ? 'sample' : 'samples'}
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground italic">
                        {toTitleCase(s.species)}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {toTitleCase(s.family)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}

          {filteredSpecies.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">{t('table.noData')}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
