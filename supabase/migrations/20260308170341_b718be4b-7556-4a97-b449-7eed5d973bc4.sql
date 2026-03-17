-- Add streak-related achievement types to the trigger
CREATE OR REPLACE FUNCTION public.award_reading_achievements()
RETURNS TRIGGER AS $$
DECLARE
  streak_count integer;
  unique_dates integer;
BEGIN
  -- Only process completed readings
  IF NEW.completed = false THEN
    RETURN NEW;
  END IF;

  -- Award "First Read" achievement
  INSERT INTO public.user_achievements (user_id, achievement_type)
  SELECT NEW.user_id, 'first_read'
  WHERE NOT EXISTS (
    SELECT 1 FROM public.reading_progress
    WHERE user_id = NEW.user_id AND completed = true AND id != NEW.id
  )
  ON CONFLICT (user_id, achievement_type) DO NOTHING;

  -- Count unique completed dates
  SELECT COUNT(DISTINCT murli_date) INTO unique_dates
  FROM public.reading_progress
  WHERE user_id = NEW.user_id AND completed = true;

  -- Award "7-Day Streak" - check consecutive days
  WITH ordered_dates AS (
    SELECT DISTINCT murli_date
    FROM public.reading_progress
    WHERE user_id = NEW.user_id AND completed = true
    ORDER BY murli_date DESC
  ),
  streaks AS (
    SELECT murli_date,
           murli_date - (ROW_NUMBER() OVER (ORDER BY murli_date DESC))::int AS grp
    FROM ordered_dates
  )
  SELECT MAX(cnt) INTO streak_count
  FROM (SELECT grp, COUNT(*) as cnt FROM streaks GROUP BY grp) sub;

  IF streak_count >= 7 THEN
    INSERT INTO public.user_achievements (user_id, achievement_type)
    VALUES (NEW.user_id, 'streak_7')
    ON CONFLICT (user_id, achievement_type) DO NOTHING;
  END IF;

  IF streak_count >= 30 THEN
    INSERT INTO public.user_achievements (user_id, achievement_type)
    VALUES (NEW.user_id, 'streak_30')
    ON CONFLICT (user_id, achievement_type) DO NOTHING;
  END IF;

  -- Award "Devoted Reader" - 50 total reads
  IF unique_dates >= 50 THEN
    INSERT INTO public.user_achievements (user_id, achievement_type)
    VALUES (NEW.user_id, 'reads_50')
    ON CONFLICT (user_id, achievement_type) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = 'public';

-- Create trigger on reading_progress
CREATE TRIGGER reading_progress_award_achievements
AFTER INSERT OR UPDATE ON public.reading_progress
FOR EACH ROW
EXECUTE FUNCTION public.award_reading_achievements();
