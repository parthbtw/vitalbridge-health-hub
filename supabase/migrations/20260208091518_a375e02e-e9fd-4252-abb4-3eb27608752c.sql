-- Add DELETE policy for doctors on profiles table
CREATE POLICY "Doctors can delete profiles"
ON public.profiles
FOR DELETE
USING (is_doctor());

-- Add DELETE policy for doctors on health_logs table  
CREATE POLICY "Doctors can delete health logs"
ON public.health_logs
FOR DELETE
USING (is_doctor());

-- Add DELETE policy for doctors on daily_summaries table
CREATE POLICY "Doctors can delete daily summaries"
ON public.daily_summaries
FOR DELETE
USING (is_doctor());