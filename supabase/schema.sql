-- Shark Sample Database Schema
-- Run this in your Supabase SQL Editor to set up the database
--
-- DATA MODEL:
-- ============
-- 1. species - Reference table of shark species (taxonomy)
-- 2. user_profiles - Scientist profiles (extends Supabase auth.users)
-- 3. shark_specimens - Sample data collected by researchers
--
-- RELATIONSHIPS:
-- - auth.users → user_profiles: 1:1 (auto-created on signup)
-- - user_profiles → shark_specimens: 1:N (scientist owns many samples)
-- - species → shark_specimens: 1:N (species referenced by many samples)

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- ENUM TYPES
-- ============================================

CREATE TYPE sex AS ENUM ('male', 'female');
CREATE TYPE maturity AS ENUM ('youngOfYear', 'immature', 'mature');
CREATE TYPE tag_type AS ENUM ('dart', 'psat', 'acoustic');
CREATE TYPE release_condition AS ENUM ('excellent', 'good', 'fair', 'poor', 'doa');
CREATE TYPE sample_type AS ENUM (
  'biopsyFinClipDorsal',
  'biopsyFinClipPectoral',
  'biopsyFinClipPelvic',
  'biopsyGillSnipLeft',
  'biopsyGillSnipRight',
  'biopsyMuscle',
  'biopsySkin',
  'bloodSampleDorsalSinuses',
  'bloodSampleTail',
  'swabAnal',
  'swabGills',
  'swabMouth',
  'other'
);
CREATE TYPE tide AS ENUM ('rising', 'falling', 'high', 'low');

-- ============================================
-- TABLES
-- ============================================

-- Species table (reference data)
CREATE TABLE species (
  id SERIAL PRIMARY KEY,
  common_name TEXT NOT NULL,
  "order" TEXT NOT NULL,
  family TEXT NOT NULL,
  genus TEXT NOT NULL,
  species TEXT NOT NULL,
  discovery_year TEXT,
  discoverer TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),

  -- Create unique constraint on taxonomy
  UNIQUE(genus, species)
);

-- Create index for common name search
CREATE INDEX idx_species_common_name ON species(common_name);
CREATE INDEX idx_species_taxonomy ON species("order", family, genus, species);

-- User/Scientist profiles table (extends Supabase auth.users)
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,

  -- Basic info
  name TEXT,
  institution TEXT,
  focus_area TEXT,
  avatar_url TEXT,

  -- Extended profile fields (for scientist profiles)
  bio TEXT,                    -- Research statement/biography
  phone TEXT,                  -- Contact phone number
  address TEXT,                -- Physical address

  -- Privacy settings (which fields are publicly visible)
  -- Default: name, bio, institution, focus_area = public; contact info = private
  visibility JSONB DEFAULT '{
    "name": true,
    "bio": true,
    "phone": false,
    "email": false,
    "address": false,
    "institution": true,
    "focusArea": true
  }'::jsonb,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create trigger to auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Shark specimens/samples table
CREATE TABLE shark_specimens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Biological data
  species_id INTEGER REFERENCES species(id),
  sex sex,
  maturity maturity,

  -- Physical measurements (all in cm)
  pre_caudal_length NUMERIC DEFAULT 0,
  fin_length NUMERIC DEFAULT 0,
  tail_length NUMERIC DEFAULT 0,
  standard_length NUMERIC DEFAULT 0,
  girth NUMERIC DEFAULT 0,

  -- Tagging information
  tag_type tag_type,
  tag_location_lat NUMERIC DEFAULT 24.786734541988906,
  tag_location_lng NUMERIC DEFAULT -81.60644531250001,

  -- Sample collection
  sample_type sample_type,

  -- Capture information
  hook_time NUMERIC DEFAULT 0,  -- minutes
  soak_time NUMERIC DEFAULT 0,  -- minutes
  release_condition release_condition,

  -- Environmental conditions
  depth NUMERIC DEFAULT 0,       -- meters
  salinity NUMERIC DEFAULT 0,    -- ppt
  temperature NUMERIC DEFAULT 0, -- celsius
  tide tide,

  -- Notes
  extended_info TEXT DEFAULT '',

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Soft delete (null = not deleted, timestamp = when deleted)
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Create trigger for shark_specimens updated_at
CREATE TRIGGER update_shark_specimens_updated_at
  BEFORE UPDATE ON shark_specimens
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create indexes for common queries
CREATE INDEX idx_shark_specimens_user_id ON shark_specimens(user_id);
CREATE INDEX idx_shark_specimens_species_id ON shark_specimens(species_id);
CREATE INDEX idx_shark_specimens_created_at ON shark_specimens(created_at DESC);
CREATE INDEX idx_shark_specimens_location ON shark_specimens(tag_location_lat, tag_location_lng);
CREATE INDEX idx_shark_specimens_deleted_at ON shark_specimens(deleted_at) WHERE deleted_at IS NULL;

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE species ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE shark_specimens ENABLE ROW LEVEL SECURITY;

-- Species: Anyone can read, only authenticated users can insert
CREATE POLICY "Species are viewable by everyone"
  ON species FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert species"
  ON species FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- User profiles: Users can read all profiles but only update their own
CREATE POLICY "User profiles are viewable by everyone"
  ON user_profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON user_profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = id);

-- Shark specimens: Users can CRUD their own specimens, read others (excluding soft-deleted)
-- Non-deleted specimens are visible to everyone
-- Deleted specimens are only visible to their owner (for potential recovery)
CREATE POLICY "Shark specimens are viewable by everyone"
  ON shark_specimens FOR SELECT
  USING (deleted_at IS NULL OR auth.uid() = user_id);

CREATE POLICY "Users can insert their own specimens"
  ON shark_specimens FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own specimens"
  ON shark_specimens FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own specimens"
  ON shark_specimens FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- TRIGGERS & FUNCTIONS
-- ============================================

-- Function to automatically create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- VIEWS (for convenience)
-- ============================================

-- View to get specimens with species info and owner profile (excludes deleted)
CREATE OR REPLACE VIEW specimens_with_details AS
SELECT
  s.*,
  sp.common_name AS species_common_name,
  sp."order" AS species_order,
  sp.family AS species_family,
  sp.genus AS species_genus,
  sp.species AS species_name,
  up.name AS owner_name,
  up.institution AS owner_institution,
  up.visibility AS owner_visibility
FROM shark_specimens s
LEFT JOIN species sp ON s.species_id = sp.id
LEFT JOIN user_profiles up ON s.user_id = up.id
WHERE s.deleted_at IS NULL;

-- View to get profile with sample count (excludes deleted specimens)
CREATE OR REPLACE VIEW profiles_with_sample_count AS
SELECT
  up.*,
  COUNT(ss.id) FILTER (WHERE ss.deleted_at IS NULL) AS sample_count
FROM user_profiles up
LEFT JOIN shark_specimens ss ON up.id = ss.user_id
GROUP BY up.id;

-- ============================================
-- SAMPLE DATA
-- ============================================

-- Sample species data (common sharks)
INSERT INTO species (common_name, "order", family, genus, species) VALUES
  ('Great White Shark', 'Lamniformes', 'Lamnidae', 'Carcharodon', 'carcharias'),
  ('Tiger Shark', 'Carcharhiniformes', 'Carcharhinidae', 'Galeocerdo', 'cuvier'),
  ('Bull Shark', 'Carcharhiniformes', 'Carcharhinidae', 'Carcharhinus', 'leucas'),
  ('Hammerhead Shark', 'Carcharhiniformes', 'Sphyrnidae', 'Sphyrna', 'lewini'),
  ('Nurse Shark', 'Orectolobiformes', 'Ginglymostomatidae', 'Ginglymostoma', 'cirratum'),
  ('Lemon Shark', 'Carcharhiniformes', 'Carcharhinidae', 'Negaprion', 'brevirostris'),
  ('Blacktip Shark', 'Carcharhiniformes', 'Carcharhinidae', 'Carcharhinus', 'limbatus'),
  ('Blue Shark', 'Carcharhiniformes', 'Carcharhinidae', 'Prionace', 'glauca'),
  ('Mako Shark', 'Lamniformes', 'Lamnidae', 'Isurus', 'oxyrinchus'),
  ('Whale Shark', 'Orectolobiformes', 'Rhincodontidae', 'Rhincodon', 'typus'),
  ('Basking Shark', 'Lamniformes', 'Cetorhinidae', 'Cetorhinus', 'maximus'),
  ('Thresher Shark', 'Lamniformes', 'Alopiidae', 'Alopias', 'vulpinus'),
  ('Oceanic Whitetip Shark', 'Carcharhiniformes', 'Carcharhinidae', 'Carcharhinus', 'longimanus'),
  ('Silky Shark', 'Carcharhiniformes', 'Carcharhinidae', 'Carcharhinus', 'falciformis'),
  ('Sandbar Shark', 'Carcharhiniformes', 'Carcharhinidae', 'Carcharhinus', 'plumbeus');

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE species IS 'Reference table of shark species with taxonomy information';
COMMENT ON TABLE user_profiles IS 'Scientist profile information (extends Supabase auth.users)';
COMMENT ON TABLE shark_specimens IS 'Shark specimen/sample data collected by researchers';
COMMENT ON VIEW specimens_with_details IS 'Specimens joined with species and owner profile info';
COMMENT ON VIEW profiles_with_sample_count IS 'User profiles with count of their specimens';
