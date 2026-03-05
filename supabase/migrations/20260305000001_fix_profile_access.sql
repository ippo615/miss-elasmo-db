-- Fix profile access: move get_all_profiles() to private schema
-- The previous migration revoked EXECUTE from all roles, which broke the
-- public_user_profiles view for authenticated users (PostgreSQL checks
-- EXECUTE permission against the calling user, not the view owner).
--
-- Solution: move the function to a "private" schema that PostgREST does not
-- expose (config.toml only exposes "public" and "graphql_public"), so it
-- cannot be called directly via RPC. Grant EXECUTE to "authenticated" so the
-- view works for logged-in users.

-- Create private schema (not exposed by PostgREST)
CREATE SCHEMA IF NOT EXISTS private;

-- Create the function in the private schema
CREATE OR REPLACE FUNCTION private.get_all_profiles()
RETURNS SETOF user_profiles
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT * FROM user_profiles;
$$;

-- Grant authenticated role access to call the function via the view
GRANT USAGE ON SCHEMA private TO authenticated;
GRANT EXECUTE ON FUNCTION private.get_all_profiles() TO authenticated;

-- Recreate the view to use the private schema function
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
FROM private.get_all_profiles();

-- Drop the public schema function so it's no longer callable via RPC
DROP FUNCTION IF EXISTS public.get_all_profiles();
