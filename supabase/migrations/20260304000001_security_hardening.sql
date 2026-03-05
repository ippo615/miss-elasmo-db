-- Security hardening migration
-- Fixes: user_profiles PII exposure, specimen ownership transfer

-- ============================================
-- FIX 1: Restrict user_profiles SELECT to owner only
-- ============================================
-- The previous policy allowed anyone (including unauthenticated users with the
-- public anon key) to read all profile fields, bypassing visibility settings.
-- All non-owner reads should go through the public_user_profiles view, which
-- applies visibility-based field masking.

DROP POLICY "User profiles are viewable by everyone" ON user_profiles;

-- Owner can read their own full profile
CREATE POLICY "Users can read their own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = id);

-- Grant anon and authenticated roles access to the privacy-aware view.
-- The view uses CASE expressions to mask fields based on visibility settings,
-- and it reads from user_profiles using the view-definer's permissions
-- (since views in PostgreSQL execute with the permissions of the view owner).
-- However, for RLS-enabled tables, SELECT policies are still checked against
-- the calling user's role. We need a security-barrier wrapper to allow the
-- view to read profiles on behalf of other users.

-- Create a SECURITY DEFINER function that the view can call to bypass RLS
CREATE OR REPLACE FUNCTION public.get_all_profiles()
RETURNS SETOF user_profiles
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT * FROM user_profiles;
$$;

-- Recreate the privacy-aware view using the security definer function
CREATE OR REPLACE VIEW public_user_profiles AS
SELECT
  id,
  created_at,
  updated_at,
  avatar_url,
  visibility,
  CASE WHEN auth.uid() = id OR (visibility->>'name')::boolean THEN name ELSE NULL END AS name,
  CASE WHEN auth.uid() = id OR (visibility->>'bio')::boolean THEN bio ELSE NULL END AS bio,
  CASE WHEN auth.uid() = id OR (visibility->>'email')::boolean THEN email ELSE NULL END AS email,
  CASE WHEN auth.uid() = id OR (visibility->>'phone')::boolean THEN phone ELSE NULL END AS phone,
  CASE WHEN auth.uid() = id OR (visibility->>'address')::boolean THEN address ELSE NULL END AS address,
  CASE WHEN auth.uid() = id OR (visibility->>'institution')::boolean THEN institution ELSE NULL END AS institution,
  CASE WHEN auth.uid() = id OR (visibility->>'focusArea')::boolean THEN focus_area ELSE NULL END AS focus_area
FROM public.get_all_profiles();

-- ============================================
-- FIX 2: Prevent specimen ownership transfer
-- ============================================
-- Add WITH CHECK to ensure user_id cannot be changed on update.

DROP POLICY "Users can update their own specimens" ON shark_specimens;

CREATE POLICY "Users can update their own specimens"
  ON shark_specimens FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
