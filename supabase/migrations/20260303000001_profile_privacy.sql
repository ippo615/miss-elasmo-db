-- Profile Privacy: Create a view that respects visibility settings
-- Non-owners only see fields the profile owner has marked as public.
-- Also update handle_new_user() to copy full_name from auth metadata.

-- Privacy-aware view for reading profiles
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
FROM user_profiles;

-- Update handle_new_user to copy full_name from signup metadata
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, name)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
