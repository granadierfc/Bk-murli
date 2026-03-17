import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import type { FullMurli, MurliSection, MurliMetadata, MurliTeachings } from "@/data/mockMurli";
import { useAuth } from "@/hooks/useAuth";
import { getLocalMurli, getLocalMurliDates } from "@/lib/localMurli";

export const useMurli = (date: string) => {
  const { permissions, loading } = useAuth();
  const today = format(new Date(), "yyyy-MM-dd");
  const canPreviewFutureMurlis = permissions.canPreviewFutureMurlis;

  return useQuery({
    queryKey: ["murli", date, canPreviewFutureMurlis],
    enabled: !loading,
    queryFn: async (): Promise<FullMurli | null> => {
      let query = supabase
        .from("murlis")
        .select("*")
        .eq("murli_date", date)
        .eq("is_published", true);

      if (!canPreviewFutureMurlis) {
        query = query.lte("murli_date", today);
      }

      const { data: murli, error } = await query.maybeSingle();
      if (error) throw error;
      if (!murli) {
        return date <= today ? getLocalMurli(date) : null;
      }

      // Fetch sections, metadata, teachings in parallel
      const [sectionsRes, metaRes, teachRes] = await Promise.all([
        supabase
          .from("murli_sections")
          .select("*")
          .eq("murli_id", murli.id)
          .order("section_number"),
        supabase
          .from("murli_metadata")
          .select("*")
          .eq("murli_id", murli.id)
          .maybeSingle(),
        supabase
          .from("murli_teachings")
          .select("*")
          .eq("murli_id", murli.id)
          .maybeSingle(),
      ]);

      if (sectionsRes.error) throw sectionsRes.error;

      const allSections = (sectionsRes.data ?? []) as unknown as MurliSection[];
      const sections = allSections.filter((s) => !s.is_quick_read);
      const quickSections = allSections.filter((s) => s.is_quick_read);

      return {
        id: murli.id,
        murli_date: murli.murli_date,
        title: murli.title,
        language: murli.language,
        full_text: murli.full_text,
        is_published: murli.is_published,
        displayDate: format(new Date(murli.murli_date + "T00:00:00"), "EEEE, do MMMM yyyy"),
        sections,
        quickSections,
        metadata: (metaRes.data as unknown as MurliMetadata) ?? null,
        teachings: (teachRes.data as unknown as MurliTeachings) ?? null,
      };
    },
  });
};

export const useMurliDates = () => {
  const { permissions, loading } = useAuth();
  const today = format(new Date(), "yyyy-MM-dd");
  const canPreviewFutureMurlis = permissions.canPreviewFutureMurlis;

  return useQuery({
    queryKey: ["murli-dates", canPreviewFutureMurlis],
    enabled: !loading,
    queryFn: async () => {
      let query = supabase
        .from("murlis")
        .select("id, murli_date, title")
        .eq("is_published", true)
        .order("murli_date", { ascending: false });

      if (!canPreviewFutureMurlis) {
        query = query.lte("murli_date", today);
      }

      const { data, error } = await query;
      if (error) throw error;
      const remoteDates = data ?? [];
      const fallbackDates = getLocalMurliDates();
      const seen = new Set(remoteDates.map((entry) => entry.murli_date));
      const merged = [...remoteDates, ...fallbackDates.filter((entry) => !seen.has(entry.murli_date))];
      return merged.sort((a, b) => b.murli_date.localeCompare(a.murli_date));
    },
  });
};
