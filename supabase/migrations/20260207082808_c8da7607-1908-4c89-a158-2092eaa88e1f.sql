-- Fix the analyze_heart_rate function to have immutable search_path
CREATE OR REPLACE FUNCTION public.analyze_heart_rate()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.bpm > 100 THEN
    NEW.status := 'Alert';
  ELSE
    NEW.status := 'Normal';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;