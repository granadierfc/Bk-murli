CREATE OR REPLACE FUNCTION public.can_access_admin(_user_id UUID DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_any_role(
    _user_id,
    ARRAY[
      'owner'::public.app_role,
      'admin'::public.app_role,
      'murli_editor'::public.app_role,
      'tapasya_editor'::public.app_role,
      'discussion_moderator'::public.app_role,
      'quiz_editor'::public.app_role,
      'summary_editor'::public.app_role
    ]
  );
$$;

CREATE OR REPLACE FUNCTION public.can_manage_users(_user_id UUID DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_role(_user_id, 'owner'::public.app_role);
$$;

CREATE OR REPLACE FUNCTION public.can_manage_murlis(_user_id UUID DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_any_role(
    _user_id,
    ARRAY['owner'::public.app_role, 'admin'::public.app_role, 'murli_editor'::public.app_role]
  );
$$;

CREATE OR REPLACE FUNCTION public.can_preview_future_murlis(_user_id UUID DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.can_manage_murlis(_user_id);
$$;

CREATE OR REPLACE FUNCTION public.can_manage_tapasya(_user_id UUID DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_any_role(
    _user_id,
    ARRAY['owner'::public.app_role, 'admin'::public.app_role, 'tapasya_editor'::public.app_role]
  );
$$;

CREATE OR REPLACE FUNCTION public.can_moderate_discussions(_user_id UUID DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_any_role(
    _user_id,
    ARRAY['owner'::public.app_role, 'admin'::public.app_role, 'discussion_moderator'::public.app_role]
  );
$$;

CREATE OR REPLACE FUNCTION public.can_manage_quizzes(_user_id UUID DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_any_role(
    _user_id,
    ARRAY['owner'::public.app_role, 'admin'::public.app_role, 'quiz_editor'::public.app_role]
  );
$$;

CREATE OR REPLACE FUNCTION public.can_manage_summaries(_user_id UUID DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_any_role(
    _user_id,
    ARRAY['owner'::public.app_role, 'admin'::public.app_role, 'summary_editor'::public.app_role]
  );
$$;

CREATE OR REPLACE FUNCTION public.admin_user_directory()
RETURNS TABLE (
  user_id UUID,
  email TEXT,
  display_name TEXT,
  roles public.app_role[]
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    au.id AS user_id,
    au.email::text AS email,
    p.display_name,
    COALESCE(
      array_agg(ur.role ORDER BY ur.role::text) FILTER (WHERE ur.role IS NOT NULL),
      '{}'::public.app_role[]
    ) AS roles
  FROM auth.users au
  LEFT JOIN public.profiles p ON p.user_id = au.id
  LEFT JOIN public.user_roles ur ON ur.user_id = au.id
  WHERE public.can_manage_users(auth.uid())
  GROUP BY au.id, au.email, p.display_name
  ORDER BY COALESCE(p.display_name, au.email), au.email;
$$;

DROP POLICY IF EXISTS "Admins can read all roles" ON public.user_roles;
CREATE POLICY "Managers can read all roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (public.can_manage_users(auth.uid()));

CREATE POLICY "Managers can insert roles"
  ON public.user_roles FOR INSERT
  TO authenticated
  WITH CHECK (public.can_manage_users(auth.uid()));

CREATE POLICY "Managers can delete roles"
  ON public.user_roles FOR DELETE
  TO authenticated
  USING (public.can_manage_users(auth.uid()));

DROP POLICY IF EXISTS "Published murlis readable by all" ON public.murlis;
CREATE POLICY "Published murlis readable by all" ON public.murlis
  FOR SELECT USING (
    (is_published = true AND murli_date <= CURRENT_DATE)
    OR public.can_preview_future_murlis(auth.uid())
  );

DROP POLICY IF EXISTS "Admins can insert murlis" ON public.murlis;
CREATE POLICY "Murli managers can insert murlis" ON public.murlis
  FOR INSERT WITH CHECK (public.can_manage_murlis(auth.uid()));

DROP POLICY IF EXISTS "Admins can update murlis" ON public.murlis;
CREATE POLICY "Murli managers can update murlis" ON public.murlis
  FOR UPDATE USING (public.can_manage_murlis(auth.uid()));

DROP POLICY IF EXISTS "Admins can delete murlis" ON public.murlis;
CREATE POLICY "Murli managers can delete murlis" ON public.murlis
  FOR DELETE USING (public.can_manage_murlis(auth.uid()));

DROP POLICY IF EXISTS "Sections readable with published murli" ON public.murli_sections;
CREATE POLICY "Sections readable with published murli" ON public.murli_sections
  FOR SELECT USING (
    EXISTS (
      SELECT 1
      FROM public.murlis
      WHERE id = murli_id
        AND (
          (is_published = true AND murli_date <= CURRENT_DATE)
          OR public.can_preview_future_murlis(auth.uid())
        )
    )
  );

DROP POLICY IF EXISTS "Admins can insert sections" ON public.murli_sections;
CREATE POLICY "Murli managers can insert sections" ON public.murli_sections
  FOR INSERT WITH CHECK (public.can_manage_murlis(auth.uid()));

DROP POLICY IF EXISTS "Admins can update sections" ON public.murli_sections;
CREATE POLICY "Murli managers can update sections" ON public.murli_sections
  FOR UPDATE USING (public.can_manage_murlis(auth.uid()));

DROP POLICY IF EXISTS "Admins can delete sections" ON public.murli_sections;
CREATE POLICY "Murli managers can delete sections" ON public.murli_sections
  FOR DELETE USING (public.can_manage_murlis(auth.uid()));

DROP POLICY IF EXISTS "Metadata readable with published murli" ON public.murli_metadata;
CREATE POLICY "Metadata readable with published murli" ON public.murli_metadata
  FOR SELECT USING (
    EXISTS (
      SELECT 1
      FROM public.murlis
      WHERE id = murli_id
        AND (
          (is_published = true AND murli_date <= CURRENT_DATE)
          OR public.can_preview_future_murlis(auth.uid())
        )
    )
  );

DROP POLICY IF EXISTS "Admins can insert metadata" ON public.murli_metadata;
CREATE POLICY "Murli managers can insert metadata" ON public.murli_metadata
  FOR INSERT WITH CHECK (public.can_manage_murlis(auth.uid()));

DROP POLICY IF EXISTS "Admins can update metadata" ON public.murli_metadata;
CREATE POLICY "Murli managers can update metadata" ON public.murli_metadata
  FOR UPDATE USING (public.can_manage_murlis(auth.uid()));

DROP POLICY IF EXISTS "Admins can delete metadata" ON public.murli_metadata;
CREATE POLICY "Murli managers can delete metadata" ON public.murli_metadata
  FOR DELETE USING (public.can_manage_murlis(auth.uid()));

DROP POLICY IF EXISTS "Teachings readable with published murli" ON public.murli_teachings;
CREATE POLICY "Teachings readable with published murli" ON public.murli_teachings
  FOR SELECT USING (
    EXISTS (
      SELECT 1
      FROM public.murlis
      WHERE id = murli_id
        AND (
          (is_published = true AND murli_date <= CURRENT_DATE)
          OR public.can_preview_future_murlis(auth.uid())
        )
    )
  );

DROP POLICY IF EXISTS "Admins can insert teachings" ON public.murli_teachings;
CREATE POLICY "Murli managers can insert teachings" ON public.murli_teachings
  FOR INSERT WITH CHECK (public.can_manage_murlis(auth.uid()));

DROP POLICY IF EXISTS "Admins can update teachings" ON public.murli_teachings;
CREATE POLICY "Murli managers can update teachings" ON public.murli_teachings
  FOR UPDATE USING (public.can_manage_murlis(auth.uid()));

DROP POLICY IF EXISTS "Admins can delete teachings" ON public.murli_teachings;
CREATE POLICY "Murli managers can delete teachings" ON public.murli_teachings
  FOR DELETE USING (public.can_manage_murlis(auth.uid()));

DROP POLICY IF EXISTS "Published murlis readable by all" ON public.murli_content;
CREATE POLICY "Published murlis readable by all"
  ON public.murli_content FOR SELECT
  USING (
    (is_published = true AND murli_date <= CURRENT_DATE)
    OR public.can_preview_future_murlis(auth.uid())
  );

DROP POLICY IF EXISTS "Users can see approved submissions" ON public.qa_submissions;
CREATE POLICY "Users can see approved submissions"
  ON public.qa_submissions FOR SELECT
  USING (
    status = 'approved'
    OR user_id = auth.uid()
    OR public.can_moderate_discussions(auth.uid())
  );

DROP POLICY IF EXISTS "Admins can update submissions" ON public.qa_submissions;
CREATE POLICY "Moderators can update submissions"
  ON public.qa_submissions FOR UPDATE
  TO authenticated
  USING (public.can_moderate_discussions(auth.uid()));

DROP POLICY IF EXISTS "Admins can delete submissions" ON public.qa_submissions;
CREATE POLICY "Moderators can delete submissions"
  ON public.qa_submissions FOR DELETE
  TO authenticated
  USING (public.can_moderate_discussions(auth.uid()));

DROP POLICY IF EXISTS "Published quizzes readable by all" ON public.quizzes;
CREATE POLICY "Published quizzes readable by all" ON public.quizzes FOR SELECT USING (
  (is_published = true AND status = 'approved')
  OR public.can_manage_quizzes(auth.uid())
  OR (created_by = auth.uid())
);

DROP POLICY IF EXISTS "Admins can update quizzes" ON public.quizzes;
CREATE POLICY "Quiz managers can update quizzes" ON public.quizzes
  FOR UPDATE USING (public.can_manage_quizzes(auth.uid()));

DROP POLICY IF EXISTS "Admins can delete quizzes" ON public.quizzes;
CREATE POLICY "Quiz managers can delete quizzes" ON public.quizzes
  FOR DELETE USING (public.can_manage_quizzes(auth.uid()));

DROP POLICY IF EXISTS "Questions readable with quiz" ON public.quiz_questions;
CREATE POLICY "Questions readable with quiz" ON public.quiz_questions FOR SELECT USING (
  EXISTS (
    SELECT 1
    FROM public.quizzes
    WHERE quizzes.id = quiz_questions.quiz_id
      AND (
        (quizzes.is_published = true AND quizzes.status = 'approved')
        OR public.can_manage_quizzes(auth.uid())
        OR quizzes.created_by = auth.uid()
      )
  )
);

DROP POLICY IF EXISTS "Admins can update questions" ON public.quiz_questions;
CREATE POLICY "Quiz managers can update questions" ON public.quiz_questions
  FOR UPDATE USING (public.can_manage_quizzes(auth.uid()));

DROP POLICY IF EXISTS "Admins can delete questions" ON public.quiz_questions;
CREATE POLICY "Quiz managers can delete questions" ON public.quiz_questions
  FOR DELETE USING (public.can_manage_quizzes(auth.uid()));

DROP POLICY IF EXISTS "Published summaries readable by all" ON public.murli_summaries;
CREATE POLICY "Published summaries readable by all" ON public.murli_summaries FOR SELECT USING (
  is_published = true OR public.can_manage_summaries(auth.uid())
);

DROP POLICY IF EXISTS "Admins can insert summaries" ON public.murli_summaries;
CREATE POLICY "Summary managers can insert summaries" ON public.murli_summaries
  FOR INSERT WITH CHECK (public.can_manage_summaries(auth.uid()));

DROP POLICY IF EXISTS "Admins can update summaries" ON public.murli_summaries;
CREATE POLICY "Summary managers can update summaries" ON public.murli_summaries
  FOR UPDATE USING (public.can_manage_summaries(auth.uid()));

DROP POLICY IF EXISTS "Admins can delete summaries" ON public.murli_summaries;
CREATE POLICY "Summary managers can delete summaries" ON public.murli_summaries
  FOR DELETE USING (public.can_manage_summaries(auth.uid()));

DROP POLICY IF EXISTS "Published series readable by all" ON public.tapasya_series;
CREATE POLICY "Published series readable by all" ON public.tapasya_series
  FOR SELECT TO public
  USING (is_published = true OR public.can_manage_tapasya(auth.uid()));

DROP POLICY IF EXISTS "Admins can insert series" ON public.tapasya_series;
CREATE POLICY "Tapasya managers can insert series" ON public.tapasya_series
  FOR INSERT TO authenticated
  WITH CHECK (public.can_manage_tapasya(auth.uid()));

DROP POLICY IF EXISTS "Admins can update series" ON public.tapasya_series;
CREATE POLICY "Tapasya managers can update series" ON public.tapasya_series
  FOR UPDATE TO authenticated
  USING (public.can_manage_tapasya(auth.uid()));

DROP POLICY IF EXISTS "Admins can delete series" ON public.tapasya_series;
CREATE POLICY "Tapasya managers can delete series" ON public.tapasya_series
  FOR DELETE TO authenticated
  USING (public.can_manage_tapasya(auth.uid()));

DROP POLICY IF EXISTS "Days readable with published series" ON public.tapasya_days;
CREATE POLICY "Days readable with published series" ON public.tapasya_days
  FOR SELECT TO public
  USING (
    EXISTS (
      SELECT 1
      FROM public.tapasya_series
      WHERE tapasya_series.id = tapasya_days.series_id
        AND (tapasya_series.is_published = true OR public.can_manage_tapasya(auth.uid()))
    )
  );

DROP POLICY IF EXISTS "Admins can insert days" ON public.tapasya_days;
CREATE POLICY "Tapasya managers can insert days" ON public.tapasya_days
  FOR INSERT TO authenticated
  WITH CHECK (public.can_manage_tapasya(auth.uid()));

DROP POLICY IF EXISTS "Admins can update days" ON public.tapasya_days;
CREATE POLICY "Tapasya managers can update days" ON public.tapasya_days
  FOR UPDATE TO authenticated
  USING (public.can_manage_tapasya(auth.uid()));

DROP POLICY IF EXISTS "Admins can delete days" ON public.tapasya_days;
CREATE POLICY "Tapasya managers can delete days" ON public.tapasya_days
  FOR DELETE TO authenticated
  USING (public.can_manage_tapasya(auth.uid()));
