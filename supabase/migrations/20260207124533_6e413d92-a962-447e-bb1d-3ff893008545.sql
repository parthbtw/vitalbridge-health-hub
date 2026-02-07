-- Create a security definer function to check if user is a doctor
-- Using email check as a hackathon shortcut for admin role
CREATE OR REPLACE FUNCTION public.is_doctor()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (SELECT email FROM auth.users WHERE id = auth.uid()) = 'doctor@demo.com'
$$;

-- Update health_logs RLS: Allow doctors to view all health logs
CREATE POLICY "Doctors can view all health logs"
ON public.health_logs
FOR SELECT
USING (public.is_doctor());

-- Update profiles RLS: Allow doctors to view all profiles
CREATE POLICY "Doctors can view all profiles"
ON public.profiles
FOR SELECT
USING (public.is_doctor());

-- Update daily_summaries RLS: Allow doctors to view all summaries
CREATE POLICY "Doctors can view all daily summaries"
ON public.daily_summaries
FOR SELECT
USING (public.is_doctor());

-- Allow doctors to update daily summaries (for clinical notes)
CREATE POLICY "Doctors can update all daily summaries"
ON public.daily_summaries
FOR UPDATE
USING (public.is_doctor());