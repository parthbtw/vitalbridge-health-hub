-- Add clinical metrics columns to health_logs table
ALTER TABLE public.health_logs
ADD COLUMN IF NOT EXISTS body_temp numeric,
ADD COLUMN IF NOT EXISTS systolic_bp integer,
ADD COLUMN IF NOT EXISTS diastolic_bp integer,
ADD COLUMN IF NOT EXISTS hrv integer,
ADD COLUMN IF NOT EXISTS respiration_rate integer;

-- Add comments for documentation
COMMENT ON COLUMN public.health_logs.body_temp IS 'Body temperature in Celsius';
COMMENT ON COLUMN public.health_logs.systolic_bp IS 'Systolic blood pressure in mmHg';
COMMENT ON COLUMN public.health_logs.diastolic_bp IS 'Diastolic blood pressure in mmHg';
COMMENT ON COLUMN public.health_logs.hrv IS 'Heart rate variability in milliseconds';
COMMENT ON COLUMN public.health_logs.respiration_rate IS 'Respiration rate in breaths per minute';