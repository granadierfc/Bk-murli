ALTER TABLE public.reading_progress
ADD COLUMN session_count INTEGER NOT NULL DEFAULT 0;

UPDATE public.reading_progress
SET session_count = CASE
  WHEN completed = true OR time_spent_seconds > 0 OR coalesce(array_length(pages_read, 1), 0) > 0 THEN 1
  ELSE 0
END
WHERE session_count = 0;
