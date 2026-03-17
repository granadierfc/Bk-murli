ALTER TABLE public.qa_submissions
ALTER COLUMN murli_date DROP NOT NULL;

ALTER TABLE public.qa_submissions
ADD COLUMN context_type TEXT NOT NULL DEFAULT 'murli' CHECK (context_type IN ('murli', 'tapasya')),
ADD COLUMN parent_id UUID REFERENCES public.qa_submissions(id) ON DELETE CASCADE,
ADD COLUMN tapasya_series_id UUID REFERENCES public.tapasya_series(id) ON DELETE CASCADE,
ADD COLUMN tapasya_day_number INTEGER;

ALTER TABLE public.qa_submissions
ADD CONSTRAINT qa_context_requirements CHECK (
  (context_type = 'murli' AND murli_date IS NOT NULL)
  OR
  (context_type = 'tapasya' AND tapasya_series_id IS NOT NULL AND tapasya_day_number IS NOT NULL)
);

CREATE INDEX idx_qa_submissions_context
ON public.qa_submissions (context_type, murli_date, tapasya_series_id, tapasya_day_number, parent_id);
