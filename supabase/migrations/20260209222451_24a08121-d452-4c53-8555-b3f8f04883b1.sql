
-- 1. Drop the foreign key constraint on profiles.user_id -> auth.users
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_user_id_fkey;

-- 2. Insert Demo Patient profile
INSERT INTO public.profiles (user_id, email, full_name)
VALUES ('00000000-0000-0000-0000-000000000000', 'demo@vitalbridge.com', 'Demo Patient')
ON CONFLICT (user_id) DO NOTHING;

-- 3. Insert Demo Doctor profile
INSERT INTO public.profiles (user_id, email, full_name)
VALUES ('11111111-1111-1111-1111-111111111111', 'doctor@demo.com', 'Dr. Demo')
ON CONFLICT (user_id) DO NOTHING;
