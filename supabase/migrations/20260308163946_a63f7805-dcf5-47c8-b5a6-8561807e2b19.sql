
DROP VIEW IF EXISTS public.quiz_leaderboard;
CREATE VIEW public.quiz_leaderboard WITH (security_invoker = true) AS
SELECT 
  qa.user_id,
  p.display_name,
  p.avatar_url,
  COUNT(qa.id) AS quizzes_taken,
  SUM(qa.score) AS total_score,
  SUM(qa.total_questions) AS total_questions,
  ROUND(AVG(qa.score::numeric / NULLIF(qa.total_questions, 0) * 100), 1) AS avg_percentage
FROM quiz_attempts qa
JOIN profiles p ON p.user_id = qa.user_id
GROUP BY qa.user_id, p.display_name, p.avatar_url
ORDER BY total_score DESC, avg_percentage DESC;
