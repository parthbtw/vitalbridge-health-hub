
CREATE POLICY "Doctors can view all health logs"
ON public.health_logs
FOR SELECT
USING (is_doctor());
