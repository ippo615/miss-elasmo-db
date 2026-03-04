/**
 * New Sample Page
 * Page for creating a new shark specimen entry
 */

import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { SpecimenForm } from '../components/SpecimenForm';
import { useSpecimens } from '../hooks/useSpecimens';
import { useAuth } from '../contexts';
import { isMockMode } from '../lib/mock-data';
import type { SharkSpecimenFormData } from '../types/database';

export function NewSamplePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addSpecimen } = useSpecimens();

  const handleSubmit = async (data: SharkSpecimenFormData) => {
    // Transform form data to database format
    const specimenData = {
      user_id: user!.id,
      species_id: data.species,
      sex: data.sex,
      maturity: data.maturity,
      tag_type: data.tagType,
      release_condition: data.releaseCondition,
      sample_type: data.sampleType,
      pre_caudal_length: data.preCaudalLength,
      fin_length: data.finLength,
      tail_length: data.tailLength,
      standard_length: data.standardLength,
      girth: data.girth,
      hook_time: data.hookTime,
      soak_time: data.soakTime,
      depth: data.depth,
      salinity: data.salinity,
      temperature: data.temperature,
      tide: data.tide,
      tag_location_lat: data.tagLocation.lat,
      tag_location_lng: data.tagLocation.lng,
      extended_info: data.extendedInfo,
      available: true,
    };

    const result = await addSpecimen(specimenData);
    if (result) {
      navigate('/samples');
    }
  };

  const handleCancel = () => {
    navigate('/samples');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} aria-label="Go back">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {t('specimen.new')}
          </h1>
          <p className="text-muted-foreground">
            {t('specimen.title')}
          </p>
        </div>
      </div>

      {/* Mock mode banner */}
      {isMockMode() && (
        <div
          className="flex items-center gap-3 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 p-4"
          role="alert"
        >
          <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0" aria-hidden="true" />
          <div className="text-sm">
            <p className="font-medium text-amber-800 dark:text-amber-200">
              Demo Mode
            </p>
            <p className="text-amber-700 dark:text-amber-300">
              Running without Supabase. Data will be stored locally in memory and will be lost on page refresh.
            </p>
          </div>
        </div>
      )}

      {/* Form */}
      <SpecimenForm
        onSubmit={handleSubmit}
        onCancel={handleCancel}
      />
    </div>
  );
}
