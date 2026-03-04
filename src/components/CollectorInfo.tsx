/**
 * Collector contact info component.
 * Shows public profile fields for the specimen collector, gated by login state.
 */

import { useTranslation } from 'react-i18next';
import { User, Mail, Phone, Building, Lock } from 'lucide-react';
import type { ScientistProfile, ProfileVisibility } from '../types/database';

export function CollectorInfo({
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
