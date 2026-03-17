CREATE OR REPLACE FUNCTION public.has_any_role(_user_id UUID, _roles public.app_role[])
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = ANY(_roles)
  )
$$;

CREATE OR REPLACE FUNCTION public.get_user_roles(_user_id UUID DEFAULT auth.uid())
RETURNS public.app_role[]
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(array_agg(role ORDER BY role), ARRAY[]::public.app_role[])
  FROM public.user_roles
  WHERE user_id = _user_id
$$;

CREATE OR REPLACE FUNCTION public.get_user_permissions(_user_id UUID DEFAULT auth.uid())
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH role_flags AS (
    SELECT
      public.has_role(_user_id, 'owner') AS is_owner,
      public.has_role(_user_id, 'admin') AS is_admin,
      public.has_role(_user_id, 'murli_editor') AS is_murli_editor,
      public.has_role(_user_id, 'tapasya_editor') AS is_tapasya_editor,
      public.has_role(_user_id, 'discussion_moderator') AS is_discussion_moderator,
      public.has_role(_user_id, 'quiz_editor') AS is_quiz_editor,
      public.has_role(_user_id, 'summary_editor') AS is_summary_editor
  )
  SELECT jsonb_build_object(
    'is_owner', is_owner,
    'is_admin', is_admin,
    'can_access_admin', (
      is_owner
      OR is_admin
      OR is_murli_editor
      OR is_tapasya_editor
      OR is_discussion_moderator
      OR is_quiz_editor
      OR is_summary_editor
    ),
    'can_manage_users', is_owner,
    'can_manage_murlis', (is_owner OR is_admin OR is_murli_editor),
    'can_preview_future_murlis', (is_owner OR is_admin OR is_murli_editor),
    'can_manage_tapasya', (is_owner OR is_admin OR is_tapasya_editor),
    'can_moderate_discussions', (is_owner OR is_admin OR is_discussion_moderator),
    'can_manage_quizzes', (is_owner OR is_admin OR is_quiz_editor),
    'can_manage_summaries', (is_owner OR is_admin OR is_summary_editor)
  )
  FROM role_flags
$$;
