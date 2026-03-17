DROP POLICY IF EXISTS "Published murlis readable by all" ON public.murlis;
CREATE POLICY "Published murlis readable by all" ON public.murlis
  FOR SELECT USING (
    (is_published = true AND murli_date <= CURRENT_DATE)
    OR has_role(auth.uid(), 'admin')
  );

DROP POLICY IF EXISTS "Sections readable with published murli" ON public.murli_sections;
CREATE POLICY "Sections readable with published murli" ON public.murli_sections
  FOR SELECT USING (
    EXISTS (
      SELECT 1
      FROM public.murlis
      WHERE id = murli_id
        AND (
          (is_published = true AND murli_date <= CURRENT_DATE)
          OR has_role(auth.uid(), 'admin')
        )
    )
  );

DROP POLICY IF EXISTS "Metadata readable with published murli" ON public.murli_metadata;
CREATE POLICY "Metadata readable with published murli" ON public.murli_metadata
  FOR SELECT USING (
    EXISTS (
      SELECT 1
      FROM public.murlis
      WHERE id = murli_id
        AND (
          (is_published = true AND murli_date <= CURRENT_DATE)
          OR has_role(auth.uid(), 'admin')
        )
    )
  );

DROP POLICY IF EXISTS "Teachings readable with published murli" ON public.murli_teachings;
CREATE POLICY "Teachings readable with published murli" ON public.murli_teachings
  FOR SELECT USING (
    EXISTS (
      SELECT 1
      FROM public.murlis
      WHERE id = murli_id
        AND (
          (is_published = true AND murli_date <= CURRENT_DATE)
          OR has_role(auth.uid(), 'admin')
        )
    )
  );

DROP POLICY IF EXISTS "Published murlis readable by all" ON public.murli_content;
CREATE POLICY "Published murlis readable by all"
  ON public.murli_content FOR SELECT
  USING ((is_published = true AND murli_date <= CURRENT_DATE) OR public.has_role(auth.uid(), 'admin'));
