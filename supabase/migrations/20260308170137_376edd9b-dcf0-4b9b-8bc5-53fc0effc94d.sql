-- Fix the overly permissive INSERT policy
DROP POLICY "System can insert achievements" ON public.user_achievements;

-- Create a more restrictive policy - only authenticated users can insert their own achievements
CREATE POLICY "System can award achievements"
ON public.user_achievements
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Create trigger to automatically award achievements
CREATE OR REPLACE FUNCTION public.award_quiz_achievements()
RETURNS TRIGGER AS $$
BEGIN
  -- Award "First Quiz" achievement
  INSERT INTO public.user_achievements (user_id, achievement_type)
  SELECT NEW.user_id, 'first_quiz'
  WHERE NOT EXISTS (
    SELECT 1 FROM public.quiz_attempts
    WHERE user_id = NEW.user_id AND id != NEW.id
  )
  ON CONFLICT (user_id, achievement_type) DO NOTHING;

  -- Award "10 Quizzes Completed" achievement
  INSERT INTO public.user_achievements (user_id, achievement_type)
  SELECT NEW.user_id, 'quizzes_10'
  WHERE (
    SELECT COUNT(*) FROM public.quiz_attempts
    WHERE user_id = NEW.user_id
  ) >= 10
  ON CONFLICT (user_id, achievement_type) DO NOTHING;

  -- Award "Perfect Score" achievement
  INSERT INTO public.user_achievements (user_id, achievement_type)
  SELECT NEW.user_id, 'perfect_score'
  WHERE NEW.score = NEW.total_questions AND NEW.total_questions > 0
  ON CONFLICT (user_id, achievement_type) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = 'public';

-- Create trigger on quiz_attempts
CREATE TRIGGER quiz_attempts_award_achievements
AFTER INSERT ON public.quiz_attempts
FOR EACH ROW
EXECUTE FUNCTION public.award_quiz_achievements();
