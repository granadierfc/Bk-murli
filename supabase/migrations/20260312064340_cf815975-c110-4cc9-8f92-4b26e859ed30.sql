
-- Tapasya Series table
CREATE TABLE public.tapasya_series (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  topic text NOT NULL,
  description text NOT NULL DEFAULT '',
  duration_days integer NOT NULL DEFAULT 21,
  cover_image_url text,
  status text NOT NULL DEFAULT 'draft',
  is_published boolean NOT NULL DEFAULT false,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Tapasya Days table (each day's content in a series)
CREATE TABLE public.tapasya_days (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  series_id uuid NOT NULL REFERENCES public.tapasya_series(id) ON DELETE CASCADE,
  day_number integer NOT NULL,
  title text NOT NULL,
  reading_content text,
  discussion_points text[] NOT NULL DEFAULT '{}',
  practice_task text,
  media_url text,
  media_type text DEFAULT 'video',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(series_id, day_number)
);

-- Tapasya Progress table (user check-ins + journal)
CREATE TABLE public.tapasya_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  series_id uuid NOT NULL REFERENCES public.tapasya_series(id) ON DELETE CASCADE,
  day_number integer NOT NULL,
  completed boolean NOT NULL DEFAULT false,
  journal_entry text,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, series_id, day_number)
);

-- RLS
ALTER TABLE public.tapasya_series ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tapasya_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tapasya_progress ENABLE ROW LEVEL SECURITY;

-- Series: anyone can read published, admins can manage
CREATE POLICY "Published series readable by all" ON public.tapasya_series
  FOR SELECT TO public
  USING (is_published = true OR has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert series" ON public.tapasya_series
  FOR INSERT TO authenticated
  WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update series" ON public.tapasya_series
  FOR UPDATE TO authenticated
  USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete series" ON public.tapasya_series
  FOR DELETE TO authenticated
  USING (has_role(auth.uid(), 'admin'));

-- Days: readable if series is published, admins manage
CREATE POLICY "Days readable with published series" ON public.tapasya_days
  FOR SELECT TO public
  USING (EXISTS (
    SELECT 1 FROM public.tapasya_series
    WHERE tapasya_series.id = tapasya_days.series_id
    AND (tapasya_series.is_published = true OR has_role(auth.uid(), 'admin'))
  ));

CREATE POLICY "Admins can insert days" ON public.tapasya_days
  FOR INSERT TO authenticated
  WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update days" ON public.tapasya_days
  FOR UPDATE TO authenticated
  USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete days" ON public.tapasya_days
  FOR DELETE TO authenticated
  USING (has_role(auth.uid(), 'admin'));

-- Progress: users manage own progress
CREATE POLICY "Users can read own progress" ON public.tapasya_progress
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own progress" ON public.tapasya_progress
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own progress" ON public.tapasya_progress
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

-- Updated_at triggers
CREATE TRIGGER update_tapasya_series_updated_at
  BEFORE UPDATE ON public.tapasya_series
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_tapasya_days_updated_at
  BEFORE UPDATE ON public.tapasya_days
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_tapasya_progress_updated_at
  BEFORE UPDATE ON public.tapasya_progress
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
