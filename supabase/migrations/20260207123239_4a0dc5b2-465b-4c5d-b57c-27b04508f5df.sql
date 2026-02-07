-- Create daily_summaries table for analytics
CREATE TABLE public.daily_summaries (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  date date NOT NULL DEFAULT CURRENT_DATE,
  vitality_score integer NOT NULL CHECK (vitality_score >= 0 AND vitality_score <= 100),
  risk_level text NOT NULL CHECK (risk_level IN ('Low', 'Moderate', 'High')),
  summary_text text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(user_id, date)
);

-- Enable RLS
ALTER TABLE public.daily_summaries ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own daily summaries"
ON public.daily_summaries
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own daily summaries"
ON public.daily_summaries
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own daily summaries"
ON public.daily_summaries
FOR UPDATE
USING (auth.uid() = user_id);

-- Trigger for updated_at
CREATE TRIGGER update_daily_summaries_updated_at
BEFORE UPDATE ON public.daily_summaries
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();