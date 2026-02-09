
ALTER TABLE public.health_logs
  ADD COLUMN body_temp numeric NULL,
  ADD COLUMN systolic_bp integer NULL,
  ADD COLUMN diastolic_bp integer NULL,
  ADD COLUMN hrv integer NULL,
  ADD COLUMN respiration_rate integer NULL;
