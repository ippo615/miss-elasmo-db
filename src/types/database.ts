/**
 * Supabase Database Type Definitions
 * Generated from DATA_COLLECTION_FORM_SPEC.md
 */

// Enum types for dropdown fields
export type Sex = 'male' | 'female';

export type Maturity = 'youngOfYear' | 'immature' | 'mature';

export type TagType = 'dart' | 'psat' | 'acoustic';

export type ReleaseCondition = 'excellent' | 'good' | 'fair' | 'poor' | 'doa';

export type SampleType =
  | 'biopsyFinClipDorsal'
  | 'biopsyFinClipPectoral'
  | 'biopsyFinClipPelvic'
  | 'biopsyGillSnipLeft'
  | 'biopsyGillSnipRight'
  | 'biopsyMuscle'
  | 'biopsySkin'
  | 'bloodSampleDorsalSinuses'
  | 'bloodSampleTail'
  | 'swabAnal'
  | 'swabGills'
  | 'swabMouth'
  | 'other';

export type Tide = 'rising' | 'falling' | 'high' | 'low';

// Location type for tag location
export interface TagLocation {
  lat: number;
  lng: number;
}

// Species data structure
export interface Species {
  id: number;
  common_name: string;
  order: string;
  family: string;
  genus: string;
  species: string;
  discovery_year?: string | null;
  discoverer?: string | null;
}

// Shark specimen/sample data structure
export interface SharkSpecimen {
  id: string;
  created_at: string;
  updated_at: string;
  user_id: string;

  // Biological data
  species_id: number | null;
  sex: Sex | null;
  maturity: Maturity | null;

  // Physical measurements (all in cm)
  pre_caudal_length: number;
  fin_length: number;
  tail_length: number;
  standard_length: number;
  girth: number;

  // Tagging information
  tag_type: TagType | null;
  tag_location_lat: number;
  tag_location_lng: number;

  // Sample collection
  sample_type: SampleType | null;

  // Capture information
  hook_time: number; // minutes
  soak_time: number; // minutes
  release_condition: ReleaseCondition | null;

  // Environmental conditions
  depth: number; // meters
  salinity: number; // ppt
  temperature: number; // celsius
  tide: Tide | null;

  // Notes
  extended_info: string;

  // Availability
  available: boolean;

  // Soft delete - null means not deleted, timestamp means when it was deleted
  deleted_at: string | null;
}

// Insert type (omit auto-generated fields)
export type SharkSpecimenInsert = Omit<
  SharkSpecimen,
  'id' | 'created_at' | 'updated_at' | 'deleted_at'
>;

// Update type (all fields optional except id)
export type SharkSpecimenUpdate = Partial<SharkSpecimenInsert> & {
  id: string;
};

// User profile data
export interface UserProfile {
  id: string;
  created_at: string;
  updated_at: string;
  email: string;
  name: string | null;
  institution: string | null;
  focus_area: string | null;
  avatar_url: string | null;
}

// Full database schema type for Supabase client
export interface Database {
  public: {
    Tables: {
      species: {
        Row: Species;
        Insert: Omit<Species, 'id'>;
        Update: Partial<Omit<Species, 'id'>>;
      };
      shark_specimens: {
        Row: SharkSpecimen;
        Insert: SharkSpecimenInsert;
        Update: SharkSpecimenUpdate;
      };
      user_profiles: {
        Row: UserProfile;
        Insert: Omit<UserProfile, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<UserProfile, 'id' | 'created_at' | 'updated_at'>>;
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      sex: Sex;
      maturity: Maturity;
      tag_type: TagType;
      release_condition: ReleaseCondition;
      sample_type: SampleType;
      tide: Tide;
    };
  };
}

// Form data type (for use with React Hook Form)
export interface SharkSpecimenFormData {
  species: number | null;
  sex: Sex | null;
  maturity: Maturity | null;
  tagType: TagType | null;
  releaseCondition: ReleaseCondition | null;
  sampleType: SampleType | null;
  preCaudalLength: number;
  finLength: number;
  tailLength: number;
  standardLength: number;
  girth: number;
  hookTime: number;
  soakTime: number;
  depth: number;
  salinity: number;
  temperature: number;
  tide: Tide | null;
  tagLocation: TagLocation;
  extendedInfo: string;
}

// Default form values
export const defaultFormValues: SharkSpecimenFormData = {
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
  tagLocation: {
    lat: 24.786734541988906,
    lng: -81.60644531250001,
  },
  extendedInfo: '',
};

// Profile visibility settings - determines which fields are public
export interface ProfileVisibility {
  name: boolean;
  bio: boolean;
  phone: boolean;
  email: boolean;
  address: boolean;
  institution: boolean;
  focusArea: boolean;
}

// Default visibility - contact info private by default
export const defaultProfileVisibility: ProfileVisibility = {
  name: true,
  bio: true,
  phone: false,
  email: false,
  address: false,
  institution: true,
  focusArea: true,
};

// Scientist profile extends UserProfile with additional fields
export interface ScientistProfile {
  id: string;
  created_at: string;
  updated_at: string;
  email: string;
  name: string | null;
  institution: string | null;
  focus_area: string | null;
  avatar_url: string | null;
  bio: string | null;
  phone: string | null;
  address: string | null;
  visibility: ProfileVisibility;
}

// Form data type for profile editing
export interface ScientistProfileFormData {
  name: string;
  email: string;
  bio: string;
  phone: string;
  address: string;
  institution: string;
  focusArea: string;
  visibility: ProfileVisibility;
}
