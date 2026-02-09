
-- Allow inserts for the demo user (no auth session needed)
CREATE POLICY "Allow demo user inserts"
ON public.health_logs
FOR INSERT
TO anon
WITH CHECK (user_id = '00000000-0000-0000-0000-000000000000');

-- Allow demo user to read their own data
CREATE POLICY "Allow demo user selects"
ON public.health_logs
FOR SELECT
TO anon
USING (user_id = '00000000-0000-0000-0000-000000000000');

-- Same for profiles
CREATE POLICY "Allow demo user profile select"
ON public.profiles
FOR SELECT
TO anon
USING (user_id = '00000000-0000-0000-0000-000000000000');

-- Same for medications
CREATE POLICY "Allow demo user medications select"
ON public.medications
FOR SELECT
TO anon
USING (user_id = '00000000-0000-0000-0000-000000000000');

CREATE POLICY "Allow demo user medications insert"
ON public.medications
FOR INSERT
TO anon
WITH CHECK (user_id = '00000000-0000-0000-0000-000000000000');

-- Emergency contacts
CREATE POLICY "Allow demo user emergency_contacts select"
ON public.emergency_contacts
FOR SELECT
TO anon
USING (user_id = '00000000-0000-0000-0000-000000000000');

-- Daily summaries
CREATE POLICY "Allow demo user daily_summaries select"
ON public.daily_summaries
FOR SELECT
TO anon
USING (user_id = '00000000-0000-0000-0000-000000000000');

CREATE POLICY "Allow demo user daily_summaries insert"
ON public.daily_summaries
FOR INSERT
TO anon
WITH CHECK (user_id = '00000000-0000-0000-0000-000000000000');

-- Medication logs
CREATE POLICY "Allow demo user medication_logs select"
ON public.medication_logs
FOR SELECT
TO anon
USING (user_id = '00000000-0000-0000-0000-000000000000');

CREATE POLICY "Allow demo user medication_logs insert"
ON public.medication_logs
FOR INSERT
TO anon
WITH CHECK (user_id = '00000000-0000-0000-0000-000000000000');
