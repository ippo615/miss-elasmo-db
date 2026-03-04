/**
 * Mock data for local development without Supabase
 */

import speciesData from '../data/species.json';
import type { Species, SharkSpecimen, ScientistProfile } from '../types/database';
import { defaultProfileVisibility as defaultVisibility } from '../types/database';

// Use the real species data from the JSON file
export const mockSpecies: Species[] = speciesData as Species[];

// Generate a random specimen for demo
function generateRandomSpecimen(id: string, userId: string): SharkSpecimen {
  const species = mockSpecies[Math.floor(Math.random() * mockSpecies.length)];
  const sexOptions = ['male', 'female'] as const;
  const maturityOptions = ['youngOfYear', 'immature', 'mature'] as const;
  const tagTypeOptions = ['dart', 'psat', 'acoustic'] as const;
  const releaseOptions = ['excellent', 'good', 'fair', 'poor', 'doa'] as const;
  const sampleTypeOptions = [
    'biopsyFinClipDorsal', 'biopsyFinClipPectoral', 'biopsyMuscle',
    'bloodSampleTail', 'swabGills', 'swabMouth'
  ] as const;
  const tideOptions = ['rising', 'falling', 'high', 'low'] as const;

  const now = new Date().toISOString();

  return {
    id,
    created_at: now,
    updated_at: now,
    user_id: userId,
    species_id: species.id,
    sex: sexOptions[Math.floor(Math.random() * sexOptions.length)],
    maturity: maturityOptions[Math.floor(Math.random() * maturityOptions.length)],
    pre_caudal_length: Math.floor(Math.random() * 300) + 50,
    fin_length: Math.floor(Math.random() * 50) + 10,
    tail_length: Math.floor(Math.random() * 100) + 20,
    standard_length: Math.floor(Math.random() * 400) + 80,
    girth: Math.floor(Math.random() * 150) + 30,
    tag_type: tagTypeOptions[Math.floor(Math.random() * tagTypeOptions.length)],
    tag_location_lat: 24.5 + Math.random() * 2,
    tag_location_lng: -82 + Math.random() * 2,
    sample_type: sampleTypeOptions[Math.floor(Math.random() * sampleTypeOptions.length)],
    hook_time: Math.floor(Math.random() * 60) + 5,
    soak_time: Math.floor(Math.random() * 120) + 10,
    release_condition: releaseOptions[Math.floor(Math.random() * releaseOptions.length)],
    depth: Math.floor(Math.random() * 100) + 5,
    salinity: Math.floor(Math.random() * 10) + 30,
    temperature: Math.floor(Math.random() * 15) + 18,
    tide: tideOptions[Math.floor(Math.random() * tideOptions.length)],
    extended_info: '',
    available: true,
    deleted_at: null,
  };
}

// Generate mock specimens
export const mockSpecimens: SharkSpecimen[] = Array.from({ length: 10 }, (_, i) =>
  generateRandomSpecimen(`mock-${i + 1}`, 'mock-user-1')
);

// Mock user
export const mockUser = {
  id: 'mock-user-1',
  email: 'demo@example.com',
  name: 'Demo Researcher',
  institution: 'Marine Research Institute',
  focus_area: 'Shark Conservation',
};

// Check if we're in mock mode (no Supabase configured)
export function isMockMode(): boolean {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  const isMissing = !supabaseUrl || !supabaseKey ||
    supabaseUrl === 'https://placeholder.supabase.co' ||
    supabaseKey === 'placeholder-key';

  if (isMissing && import.meta.env.PROD) {
    throw new Error(
      'Supabase credentials are not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables.'
    );
  }

  return isMissing;
}

// Mock scientist profile
export const mockScientistProfile: ScientistProfile = {
  id: 'mock-user-1',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  email: 'demo@example.com',
  name: 'Dr. Jane Smith',
  institution: 'Marine Research Institute',
  focus_area: 'Shark Conservation & Migration Patterns',
  avatar_url: null,
  bio: 'Marine biologist with over 15 years of experience studying shark populations in the Gulf of Mexico. My research focuses on understanding migration patterns and developing conservation strategies for endangered species.',
  phone: '+1 (555) 123-4567',
  address: '123 Ocean Drive, Key West, FL 33040',
  visibility: { ...defaultVisibility },
};

// In-memory store for mock profile
let mockProfileStore: ScientistProfile = { ...mockScientistProfile };

// Get the mock profile
export function getMockProfile(): ScientistProfile {
  return { ...mockProfileStore };
}

// Update the mock profile
export function updateMockProfile(updates: Partial<ScientistProfile>): ScientistProfile {
  mockProfileStore = {
    ...mockProfileStore,
    ...updates,
    updated_at: new Date().toISOString(),
  };
  return { ...mockProfileStore };
}
