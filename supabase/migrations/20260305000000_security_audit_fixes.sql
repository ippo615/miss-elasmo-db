-- Security audit fixes (2026-03-05)
-- Fixes: get_all_profiles() RPC exposure, PII-leaking views, visibility JSONB validation

-- ============================================
-- FIX 1: Restrict EXECUTE on get_all_profiles()
-- ============================================
-- The SECURITY DEFINER function is callable via PostgREST RPC by anyone with
-- the anon key, returning all profile PII and bypassing RLS + visibility.
-- Revoke EXECUTE from all roles. The public_user_profiles view still works
-- because it runs as the view owner (postgres), which retains EXECUTE rights.

REVOKE ALL ON FUNCTION public.get_all_profiles() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_all_profiles() FROM anon;
REVOKE ALL ON FUNCTION public.get_all_profiles() FROM authenticated;

-- ============================================
-- FIX 2: Drop PII-leaking views
-- ============================================
-- specimens_with_details joins raw user_profiles and exposes owner_name,
-- owner_institution, and owner_visibility without checking privacy settings.
-- profiles_with_sample_count does the same for all profile fields.
-- The app does not use these views — it queries shark_specimens and
-- public_user_profiles separately. Drop them to eliminate the exposure.

DROP VIEW IF EXISTS specimens_with_details;
DROP VIEW IF EXISTS profiles_with_sample_count;

-- ============================================
-- FIX 3: Validate visibility JSONB structure
-- ============================================
-- Without validation, a direct API call could set visibility to malformed JSON
-- (e.g. {} or {"name": "not-a-boolean"}), breaking the privacy view's casts.
-- Add a CHECK constraint ensuring all required keys exist and are booleans.

ALTER TABLE user_profiles
  ADD CONSTRAINT valid_visibility CHECK (
    visibility IS NOT NULL
    AND jsonb_typeof(visibility->'name') = 'boolean'
    AND jsonb_typeof(visibility->'bio') = 'boolean'
    AND jsonb_typeof(visibility->'phone') = 'boolean'
    AND jsonb_typeof(visibility->'email') = 'boolean'
    AND jsonb_typeof(visibility->'address') = 'boolean'
    AND jsonb_typeof(visibility->'institution') = 'boolean'
    AND jsonb_typeof(visibility->'focusArea') = 'boolean'
  );
