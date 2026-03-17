
-- Create murlis table (normalized main table)
CREATE TABLE public.murlis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  murli_date date NOT NULL UNIQUE,
  title text NOT NULL,
  language text NOT NULL DEFAULT 'en',
  full_text text,
  is_published boolean NOT NULL DEFAULT false,
  uploaded_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create murli_sections table (for swipe reading cards)
CREATE TABLE public.murli_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  murli_id uuid NOT NULL REFERENCES public.murlis(id) ON DELETE CASCADE,
  section_number integer NOT NULL,
  title text NOT NULL,
  section_text text NOT NULL,
  concept_tag text,
  is_quick_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(murli_id, section_number, is_quick_read)
);

-- Create murli_metadata table
CREATE TABLE public.murli_metadata (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  murli_id uuid NOT NULL UNIQUE REFERENCES public.murlis(id) ON DELETE CASCADE,
  summary text,
  keywords text[] DEFAULT '{}',
  themes text[] DEFAULT '{}',
  key_quotes text[] DEFAULT '{}',
  reading_time_minutes integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create murli_teachings table (dataset fields)
CREATE TABLE public.murli_teachings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  murli_id uuid NOT NULL UNIQUE REFERENCES public.murlis(id) ON DELETE CASCADE,
  extracted_teachings text[] DEFAULT '{}',
  concept_tags text[] DEFAULT '{}',
  question_prompts text[] DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create user_notes table (personal notes per murli)
CREATE TABLE public.user_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  murli_id uuid NOT NULL REFERENCES public.murlis(id) ON DELETE CASCADE,
  content text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, murli_id)
);

-- Add murli_id to qa_submissions for per-murli association
ALTER TABLE public.qa_submissions ADD COLUMN murli_id uuid REFERENCES public.murlis(id) ON DELETE SET NULL;

-- Enable RLS on all new tables
ALTER TABLE public.murlis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.murli_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.murli_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.murli_teachings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_notes ENABLE ROW LEVEL SECURITY;

-- Murlis RLS
CREATE POLICY "Published murlis readable by all" ON public.murlis
  FOR SELECT USING (is_published = true OR has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can insert murlis" ON public.murlis
  FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update murlis" ON public.murlis
  FOR UPDATE USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete murlis" ON public.murlis
  FOR DELETE USING (has_role(auth.uid(), 'admin'));

-- Sections RLS
CREATE POLICY "Sections readable with published murli" ON public.murli_sections
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.murlis WHERE id = murli_id AND (is_published = true OR has_role(auth.uid(), 'admin')))
  );
CREATE POLICY "Admins can insert sections" ON public.murli_sections
  FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update sections" ON public.murli_sections
  FOR UPDATE USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete sections" ON public.murli_sections
  FOR DELETE USING (has_role(auth.uid(), 'admin'));

-- Metadata RLS
CREATE POLICY "Metadata readable with published murli" ON public.murli_metadata
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.murlis WHERE id = murli_id AND (is_published = true OR has_role(auth.uid(), 'admin')))
  );
CREATE POLICY "Admins can insert metadata" ON public.murli_metadata
  FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update metadata" ON public.murli_metadata
  FOR UPDATE USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete metadata" ON public.murli_metadata
  FOR DELETE USING (has_role(auth.uid(), 'admin'));

-- Teachings RLS
CREATE POLICY "Teachings readable with published murli" ON public.murli_teachings
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.murlis WHERE id = murli_id AND (is_published = true OR has_role(auth.uid(), 'admin')))
  );
CREATE POLICY "Admins can insert teachings" ON public.murli_teachings
  FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update teachings" ON public.murli_teachings
  FOR UPDATE USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete teachings" ON public.murli_teachings
  FOR DELETE USING (has_role(auth.uid(), 'admin'));

-- User notes RLS
CREATE POLICY "Users can read own notes" ON public.user_notes
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own notes" ON public.user_notes
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own notes" ON public.user_notes
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own notes" ON public.user_notes
  FOR DELETE USING (auth.uid() = user_id);

-- Updated_at triggers
CREATE TRIGGER update_murlis_updated_at BEFORE UPDATE ON public.murlis
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_user_notes_updated_at BEFORE UPDATE ON public.user_notes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
