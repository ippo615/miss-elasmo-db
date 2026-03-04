/**
 * Profile View Page
 * Displays scientist profile with visibility-aware rendering and their samples
 */

import { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Building,
  Microscope,
  Edit,
  Lock,
  Fish,
  Plus,
  Loader2,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { useProfile } from '../hooks/useProfile';
import { useSpecimens } from '../hooks/useSpecimens';
import { useSpeciesContext, useAuth } from '../contexts';
import { toTitleCase } from '../lib/utils';

export function ProfilePage() {
  const { t } = useTranslation();
  const { userId } = useParams<{ userId?: string }>();
  const { user } = useAuth();
  const { profile, isLoading: profileLoading, error } = useProfile(userId || user?.id);
  const { specimens, isLoading: specimensLoading } = useSpecimens();
  const { getSpeciesById } = useSpeciesContext();

  // Check if viewing own profile (no userId param means own profile)
  const isOwnProfile = !userId;

  // Filter specimens for this user
  const userSpecimens = useMemo(() => {
    if (!profile) return [];
    return specimens.filter(s => s.user_id === profile.id);
  }, [specimens, profile]);

  const isLoading = profileLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="mt-4 text-muted-foreground">{t('table.loading')}</p>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <User className="h-12 w-12 text-muted-foreground mx-auto" />
          <h2 className="mt-4 text-xl font-semibold">Profile Not Found</h2>
          <p className="mt-2 text-muted-foreground">
            The requested profile could not be found.
          </p>
        </div>
      </div>
    );
  }

  // Helper to check if a field should be shown
  const shouldShowField = (field: keyof typeof profile.visibility, value: string | null): boolean => {
    if (isOwnProfile) return true; // Owner can always see their own fields
    return profile.visibility[field] && !!value;
  };

  // Helper to render a field with private indicator for own profile
  const renderField = (
    field: keyof typeof profile.visibility,
    value: string | null,
    icon: React.ReactNode,
    label: string
  ) => {
    if (!isOwnProfile && !shouldShowField(field, value)) {
      return null;
    }

    const isPrivate = !profile.visibility[field];

    return (
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">{icon}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">{label}</span>
            {isOwnProfile && isPrivate && (
              <span className="inline-flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                <Lock className="h-3 w-3" aria-hidden="true" />
                Private
              </span>
            )}
          </div>
          <p className="text-foreground break-words">
            {value || <span className="text-muted-foreground italic">Not provided</span>}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {isOwnProfile ? 'My Profile' : 'Scientist Profile'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isOwnProfile
              ? 'View and manage your public profile'
              : 'View researcher information'}
          </p>
        </div>
        {isOwnProfile && (
          <Button asChild>
            <Link to="/profile/edit">
              <Edit className="mr-2 h-4 w-4" aria-hidden="true" />
              Edit Profile
            </Link>
          </Button>
        )}
      </div>

      {/* Profile Header Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-6">
            {/* Avatar */}
            <div className="flex-shrink-0">
              {profile.avatar_url && profile.avatar_url.startsWith('https://') ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.name || 'Profile'}
                  className="h-24 w-24 rounded-full object-cover"
                />
              ) : (
                <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-12 w-12 text-primary" aria-hidden="true" />
                </div>
              )}
            </div>

            {/* Basic Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-semibold truncate">
                  {shouldShowField('name', profile.name)
                    ? profile.name || 'Anonymous Researcher'
                    : 'Anonymous Researcher'}
                </h2>
                {isOwnProfile && !profile.visibility.name && (
                  <span className="inline-flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    Private
                  </span>
                )}
              </div>

              {shouldShowField('institution', profile.institution) && (
                <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                  <Building className="h-4 w-4" aria-hidden="true" />
                  <span>{profile.institution}</span>
                  {isOwnProfile && !profile.visibility.institution && (
                    <span className="inline-flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                    </span>
                  )}
                </div>
              )}

              {shouldShowField('focusArea', profile.focus_area) && (
                <div className="flex items-center gap-2 mt-1 text-muted-foreground">
                  <Microscope className="h-4 w-4" aria-hidden="true" />
                  <span>{profile.focus_area}</span>
                  {isOwnProfile && !profile.visibility.focusArea && (
                    <span className="inline-flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                    </span>
                  )}
                </div>
              )}

              {/* Sample count badge */}
              <div className="flex items-center gap-2 mt-3">
                <span className="inline-flex items-center gap-1.5 text-sm bg-primary/10 text-primary px-3 py-1 rounded-full">
                  <Fish className="h-4 w-4" aria-hidden="true" />
                  {userSpecimens.length} {userSpecimens.length === 1 ? 'Sample' : 'Samples'}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bio Section */}
      {(isOwnProfile || shouldShowField('bio', profile.bio)) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              About
              {isOwnProfile && !profile.visibility.bio && (
                <span className="inline-flex items-center gap-1 text-xs font-normal text-amber-600 dark:text-amber-400">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  Private
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {profile.bio ? (
              <p className="text-foreground whitespace-pre-wrap">{profile.bio}</p>
            ) : (
              <p className="text-muted-foreground italic">No bio provided</p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Contact Information */}
      {(isOwnProfile ||
        shouldShowField('email', profile.email) ||
        shouldShowField('phone', profile.phone) ||
        shouldShowField('address', profile.address)) && (
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {renderField(
              'email',
              profile.email,
              <Mail className="h-5 w-5 text-muted-foreground" aria-hidden="true" />,
              'Email'
            )}
            {renderField(
              'phone',
              profile.phone,
              <Phone className="h-5 w-5 text-muted-foreground" aria-hidden="true" />,
              'Phone'
            )}
            {renderField(
              'address',
              profile.address,
              <MapPin className="h-5 w-5 text-muted-foreground" aria-hidden="true" />,
              'Address'
            )}
          </CardContent>
        </Card>
      )}

      {/* Samples Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Fish className="h-5 w-5" aria-hidden="true" />
                {isOwnProfile ? 'My Samples' : 'Samples'}
              </CardTitle>
              <CardDescription>
                {isOwnProfile
                  ? 'Shark specimens you have collected'
                  : `Shark specimens collected by this researcher`}
              </CardDescription>
            </div>
            {isOwnProfile && (
              <Button size="sm" asChild>
                <Link to="/samples/new">
                  <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
                  Add Sample
                </Link>
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {specimensLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-hidden="true" />
              <span className="sr-only">{t('table.loading')}</span>
            </div>
          ) : userSpecimens.length === 0 ? (
            <div className="text-center py-8">
              <Fish className="h-12 w-12 text-muted-foreground mx-auto" aria-hidden="true" />
              <p className="mt-4 text-muted-foreground">
                {isOwnProfile
                  ? "You haven't collected any samples yet."
                  : 'No samples have been shared yet.'}
              </p>
              {isOwnProfile && (
                <Button className="mt-4" asChild>
                  <Link to="/samples/new">
                    <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
                    Add Your First Sample
                  </Link>
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {userSpecimens.slice(0, 5).map((specimen) => {
                const species = specimen.species_id
                  ? getSpeciesById(specimen.species_id)
                  : null;

                return (
                  <div
                    key={specimen.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium truncate">
                        {species ? toTitleCase(species.common_name) : 'Unknown Species'}
                      </h4>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                        {species && (
                          <span className="italic">
                            {species.genus} {species.species}
                          </span>
                        )}
                        {specimen.standard_length > 0 && (
                          <span>{specimen.standard_length} cm</span>
                        )}
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" aria-hidden="true" />
                          {specimen.tag_location_lat.toFixed(2)}, {specimen.tag_location_lng.toFixed(2)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 ml-4">
                      <div className="flex flex-wrap gap-1">
                        {specimen.sex && (
                          <span className="bg-secondary text-secondary-foreground px-2 py-0.5 rounded text-xs">
                            {t(`options.sex.${specimen.sex}`)}
                          </span>
                        )}
                        {specimen.maturity && (
                          <span className="bg-secondary text-secondary-foreground px-2 py-0.5 rounded text-xs">
                            {t(`options.maturity.${specimen.maturity}`)}
                          </span>
                        )}
                      </div>
                      <span className="text-sm text-muted-foreground whitespace-nowrap">
                        {new Date(specimen.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                );
              })}

              {/* Show "View All" link if there are more than 5 samples */}
              {userSpecimens.length > 5 && (
                <div className="pt-2 text-center">
                  <Button variant="outline" size="sm" asChild>
                    <Link to={`/samples?user=${profile.id}`}>
                      View All {userSpecimens.length} Samples
                    </Link>
                  </Button>
                </div>
              )}

              {/* Show link to samples page even with 5 or fewer */}
              {userSpecimens.length > 0 && userSpecimens.length <= 5 && (
                <div className="pt-2 text-center">
                  <Button variant="ghost" size="sm" asChild>
                    <Link to="/samples">
                      View in Samples List
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Privacy Notice for Own Profile */}
      {isOwnProfile && (
        <div className="flex items-start gap-3 rounded-lg bg-muted/50 p-4 text-sm">
          <Lock className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-medium">Privacy Settings</p>
            <p className="text-muted-foreground mt-1">
              Fields marked as "Private" are only visible to you. You can change visibility
              settings in the{' '}
              <Link to="/profile/edit" className="text-primary hover:underline">
                profile editor
              </Link>
              .
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
