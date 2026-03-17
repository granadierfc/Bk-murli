
-- Quizzes table (linked to a murli)
CREATE TABLE public.quizzes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  murli_id uuid NOT NULL REFERENCES public.murlis(id) ON DELETE CASCADE,
  created_by uuid NOT NULL,
  is_published boolean NOT NULL DEFAULT false,
  source text NOT NULL DEFAULT 'admin', -- 'admin' or 'user'
  status text NOT NULL DEFAULT 'pending', -- 'pending','approved','rejected'
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Quiz questions (MCQ + True/False)
CREATE TABLE public.quiz_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id uuid NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  question_text text NOT NULL,
  question_type text NOT NULL DEFAULT 'mcq', -- 'mcq' or 'true_false'
  options jsonb NOT NULL DEFAULT '[]'::jsonb, -- [{text, is_correct}]
  explanation text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Quiz attempts by users
CREATE TABLE public.quiz_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id uuid NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  answers jsonb NOT NULL DEFAULT '[]'::jsonb, -- [{question_id, selected_option, is_correct}]
  score integer NOT NULL DEFAULT 0,
  total_questions integer NOT NULL DEFAULT 0,
  completed_at timestamptz NOT NULL DEFAULT now()
);

-- Weekly/Monthly summaries (admin-written)
CREATE TABLE public.murli_summaries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period_type text NOT NULL DEFAULT 'weekly', -- 'weekly' or 'monthly'
  period_start date NOT NULL,
  period_end date NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  key_themes text[] DEFAULT '{}'::text[],
  created_by uuid NOT NULL,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- RLS on quizzes
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published quizzes readable by all" ON public.quizzes FOR SELECT USING (
  (is_published = true AND status = 'approved') OR has_role(auth.uid(), 'admin'::app_role) OR (created_by = auth.uid())
);
CREATE POLICY "Authenticated users can create quizzes" ON public.quizzes FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Admins can update quizzes" ON public.quizzes FOR UPDATE USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete quizzes" ON public.quizzes FOR DELETE USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS on quiz_questions
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Questions readable with quiz" ON public.quiz_questions FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.quizzes WHERE quizzes.id = quiz_questions.quiz_id AND ((quizzes.is_published = true AND quizzes.status = 'approved') OR has_role(auth.uid(), 'admin'::app_role) OR quizzes.created_by = auth.uid()))
);
CREATE POLICY "Users can insert questions for own quiz" ON public.quiz_questions FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.quizzes WHERE quizzes.id = quiz_questions.quiz_id AND quizzes.created_by = auth.uid())
);
CREATE POLICY "Admins can update questions" ON public.quiz_questions FOR UPDATE USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete questions" ON public.quiz_questions FOR DELETE USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS on quiz_attempts
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own attempts" ON public.quiz_attempts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own attempts" ON public.quiz_attempts FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS on murli_summaries
ALTER TABLE public.murli_summaries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published summaries readable by all" ON public.murli_summaries FOR SELECT USING (
  is_published = true OR has_role(auth.uid(), 'admin'::app_role)
);
CREATE POLICY "Admins can insert summaries" ON public.murli_summaries FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update summaries" ON public.murli_summaries FOR UPDATE USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete summaries" ON public.murli_summaries FOR DELETE USING (has_role(auth.uid(), 'admin'::app_role));
