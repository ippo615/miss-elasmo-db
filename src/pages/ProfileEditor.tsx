/**
 * Profile Editor Page
 * Form for editing scientist profile with visibility controls
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Save, X, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Textarea } from '../components/ui/Textarea';
import { Switch } from '../components/ui/Switch';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { useProfile } from '../hooks/useProfile';
import { useAuth } from '../contexts';
import { isMockMode } from '../lib/mock-data';
import type { ScientistProfileFormData } from '../types/database';
import { defaultProfileVisibility } from '../types/database';

// Form validation schema
const profileSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be 100 characters or less'),
  email: z.string().email('Invalid email address').max(254, 'Email must be 254 characters or less'),
  bio: z.string().max(2000, 'Bio must be 2000 characters or less'),
  phone: z.string().max(30, 'Phone must be 30 characters or less'),
  address: z.string().max(300, 'Address must be 300 characters or less'),
  institution: z.string().max(200, 'Institution must be 200 characters or less'),
  focusArea: z.string().max(200, 'Research focus must be 200 characters or less'),
  visibility: z.object({
    name: z.boolean(),
    bio: z.boolean(),
    phone: z.boolean(),
    email: z.boolean(),
    address: z.boolean(),
    institution: z.boolean(),
    focusArea: z.boolean(),
  }),
});

// Visibility toggle component
function VisibilityToggle({
  field,
  label,
  checked,
  onChange,
}: {
  field: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = `visibility-${field}`;

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-sm">
        {checked ? (
          <Eye className="h-4 w-4 text-green-600 dark:text-green-400" aria-hidden="true" />
        ) : (
          <EyeOff className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        )}
        <Label htmlFor={id} className="font-normal cursor-pointer">
          {label} is {checked ? 'public' : 'private'}
        </Label>
      </div>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        aria-label={`Make ${label.toLowerCase()} ${checked ? 'private' : 'public'}`}
      />
    </div>
  );
}

export function ProfileEditorPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile, isLoading, updateProfile } = useProfile(user?.id);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const defaultValues: ScientistProfileFormData = {
    name: '',
    email: '',
    bio: '',
    phone: '',
    address: '',
    institution: '',
    focusArea: '',
    visibility: { ...defaultProfileVisibility },
  };

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm<ScientistProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues,
  });

  // Populate form when profile loads
  useEffect(() => {
    if (profile) {
      reset({
        name: profile.name || '',
        email: profile.email || '',
        bio: profile.bio || '',
        phone: profile.phone || '',
        address: profile.address || '',
        institution: profile.institution || '',
        focusArea: profile.focus_area || '',
        visibility: profile.visibility || { ...defaultProfileVisibility },
      });
    }
  }, [profile, reset]);

  const handleFormSubmit = async (data: ScientistProfileFormData) => {
    setIsSubmitting(true);
    try {
      const success = await updateProfile({
        name: data.name,
        email: data.email,
        bio: data.bio,
        phone: data.phone,
        address: data.address,
        institution: data.institution,
        focus_area: data.focusArea,
        visibility: data.visibility,
      });

      if (success) {
        navigate('/profile');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/profile');
  };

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

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} aria-label="Go back">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit Profile</h1>
          <p className="text-muted-foreground">
            Update your profile information and privacy settings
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
            <p className="font-medium text-amber-800 dark:text-amber-200">Demo Mode</p>
            <p className="text-amber-700 dark:text-amber-300">
              Running without Supabase. Changes will be stored locally in memory and will be lost on page refresh.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-8">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
            <CardDescription>
              Your name and professional details
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Name */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <Input
                      id="name"
                      placeholder="Dr. Jane Smith"
                      error={!!errors.name}
                      {...field}
                    />
                  )}
                />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name.message}</p>
                )}
              </div>
              <Controller
                name="visibility.name"
                control={control}
                render={({ field }) => (
                  <VisibilityToggle
                    field="name"
                    label="Name"
                    checked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>

            {/* Institution */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="institution">Institution</Label>
                <Controller
                  name="institution"
                  control={control}
                  render={({ field }) => (
                    <Input
                      id="institution"
                      placeholder="Marine Research Institute"
                      {...field}
                    />
                  )}
                />
              </div>
              <Controller
                name="visibility.institution"
                control={control}
                render={({ field }) => (
                  <VisibilityToggle
                    field="institution"
                    label="Institution"
                    checked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>

            {/* Focus Area */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="focusArea">Research Focus</Label>
                <Controller
                  name="focusArea"
                  control={control}
                  render={({ field }) => (
                    <Input
                      id="focusArea"
                      placeholder="Shark Conservation & Migration Patterns"
                      {...field}
                    />
                  )}
                />
              </div>
              <Controller
                name="visibility.focusArea"
                control={control}
                render={({ field }) => (
                  <VisibilityToggle
                    field="focusArea"
                    label="Research focus"
                    checked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>

            {/* Bio */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="bio">Bio / Statement</Label>
                <Controller
                  name="bio"
                  control={control}
                  render={({ field }) => (
                    <Textarea
                      id="bio"
                      placeholder="Tell others about your research interests and background..."
                      rows={4}
                      {...field}
                    />
                  )}
                />
              </div>
              <Controller
                name="visibility.bio"
                control={control}
                render={({ field }) => (
                  <VisibilityToggle
                    field="bio"
                    label="Bio"
                    checked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
            <CardDescription>
              How others can reach you. Contact information is private by default.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Email */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <Input
                      id="email"
                      type="email"
                      placeholder="jane.smith@example.com"
                      error={!!errors.email}
                      {...field}
                    />
                  )}
                />
                {errors.email && (
                  <p className="text-sm text-destructive">{errors.email.message}</p>
                )}
              </div>
              <Controller
                name="visibility.email"
                control={control}
                render={({ field }) => (
                  <VisibilityToggle
                    field="email"
                    label="Email"
                    checked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>

            {/* Phone */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Controller
                  name="phone"
                  control={control}
                  render={({ field }) => (
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+1 (555) 123-4567"
                      {...field}
                    />
                  )}
                />
              </div>
              <Controller
                name="visibility.phone"
                control={control}
                render={({ field }) => (
                  <VisibilityToggle
                    field="phone"
                    label="Phone"
                    checked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>

            {/* Address */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Controller
                  name="address"
                  control={control}
                  render={({ field }) => (
                    <Textarea
                      id="address"
                      placeholder="123 Ocean Drive, Key West, FL 33040"
                      rows={2}
                      {...field}
                    />
                  )}
                />
              </div>
              <Controller
                name="visibility.address"
                control={control}
                render={({ field }) => (
                  <VisibilityToggle
                    field="address"
                    label="Address"
                    checked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>
          </CardContent>
        </Card>

        {/* Form Actions */}
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-4">
          <Button type="button" variant="outline" onClick={handleCancel}>
            <X className="mr-2 h-4 w-4" aria-hidden="true" />
            {t('form.cancel')}
          </Button>
          <Button type="submit" loading={isSubmitting} disabled={!isDirty && !isSubmitting}>
            <Save className="mr-2 h-4 w-4" aria-hidden="true" />
            {isSubmitting ? t('form.saving') : t('form.save')}
          </Button>
        </div>
      </form>
    </div>
  );
}
