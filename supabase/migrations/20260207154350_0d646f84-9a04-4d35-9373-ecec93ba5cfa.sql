-- Create medications table
CREATE TABLE public.medications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL DEFAULT auth.uid(),
  name TEXT NOT NULL,
  dosage TEXT NOT NULL,
  frequency TEXT NOT NULL,
  time_of_day TIME NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create medication_logs table
CREATE TABLE public.medication_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  medication_id UUID NOT NULL REFERENCES public.medications(id) ON DELETE CASCADE,
  user_id UUID NOT NULL DEFAULT auth.uid(),
  taken_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'taken',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT medication_logs_status_check CHECK (status IN ('taken', 'skipped'))
);

-- Enable RLS on both tables
ALTER TABLE public.medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medication_logs ENABLE ROW LEVEL SECURITY;

-- Medications RLS Policies
-- Users can view their own medications
CREATE POLICY "Users can view their own medications"
ON public.medications
FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own medications
CREATE POLICY "Users can insert their own medications"
ON public.medications
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own medications
CREATE POLICY "Users can update their own medications"
ON public.medications
FOR UPDATE
USING (auth.uid() = user_id);

-- Users can delete their own medications
CREATE POLICY "Users can delete their own medications"
ON public.medications
FOR DELETE
USING (auth.uid() = user_id);

-- Doctors can view all medications
CREATE POLICY "Doctors can view all medications"
ON public.medications
FOR SELECT
USING (is_doctor());

-- Medication Logs RLS Policies
-- Users can view their own medication logs
CREATE POLICY "Users can view their own medication logs"
ON public.medication_logs
FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own medication logs
CREATE POLICY "Users can insert their own medication logs"
ON public.medication_logs
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own medication logs
CREATE POLICY "Users can update their own medication logs"
ON public.medication_logs
FOR UPDATE
USING (auth.uid() = user_id);

-- Doctors can view all medication logs
CREATE POLICY "Doctors can view all medication logs"
ON public.medication_logs
FOR SELECT
USING (is_doctor());

-- Create trigger for updated_at on medications
CREATE TRIGGER update_medications_updated_at
BEFORE UPDATE ON public.medications
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for performance
CREATE INDEX idx_medications_user_id ON public.medications(user_id);
CREATE INDEX idx_medications_is_active ON public.medications(is_active);
CREATE INDEX idx_medication_logs_medication_id ON public.medication_logs(medication_id);
CREATE INDEX idx_medication_logs_user_id ON public.medication_logs(user_id);
CREATE INDEX idx_medication_logs_taken_at ON public.medication_logs(taken_at);