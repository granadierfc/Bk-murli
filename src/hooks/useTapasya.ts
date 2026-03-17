import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface TapasyaSeries {
  id: string;
  title: string;
  topic: string;
  description: string;
  duration_days: number;
  cover_image_url: string | null;
  status: string;
  is_published: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface TapasyaDay {
  id: string;
  series_id: string;
  day_number: number;
  title: string;
  reading_content: string | null;
  discussion_points: string[];
  practice_task: string | null;
  media_url: string | null;
  media_type: string | null;
  created_at: string;
}

export interface TapasyaProgress {
  id: string;
  user_id: string;
  series_id: string;
  day_number: number;
  completed: boolean;
  journal_entry: string | null;
  completed_at: string | null;
}

export const useTapasyaSeriesList = () => {
  return useQuery({
    queryKey: ["tapasya-series"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tapasya_series")
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as TapasyaSeries[];
    },
  });
};

export const useTapasyaSeries = (seriesId: string | undefined) => {
  return useQuery({
    queryKey: ["tapasya-series", seriesId],
    enabled: !!seriesId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tapasya_series")
        .select("*")
        .eq("id", seriesId!)
        .maybeSingle();
      if (error) throw error;
      return (data ?? null) as unknown as TapasyaSeries | null;
    },
  });
};

export const useAdminTapasyaSeriesList = () => {
  return useQuery({
    queryKey: ["admin-tapasya-series"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tapasya_series")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as TapasyaSeries[];
    },
  });
};

export const useTapasyaDays = (seriesId: string | undefined) => {
  return useQuery({
    queryKey: ["tapasya-days", seriesId],
    enabled: !!seriesId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tapasya_days")
        .select("*")
        .eq("series_id", seriesId!)
        .order("day_number");
      if (error) throw error;
      return (data ?? []) as unknown as TapasyaDay[];
    },
  });
};

export const useTapasyaProgress = (seriesId: string | undefined) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["tapasya-progress", seriesId, user?.id],
    enabled: !!seriesId && !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tapasya_progress")
        .select("*")
        .eq("series_id", seriesId!)
        .eq("user_id", user!.id);
      if (error) throw error;
      return (data ?? []) as unknown as TapasyaProgress[];
    },
  });
};

export const useCheckInDay = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({
      seriesId,
      dayNumber,
      journalEntry,
    }: {
      seriesId: string;
      dayNumber: number;
      journalEntry?: string;
    }) => {
      if (!user) throw new Error("Must be logged in");
      const { error } = await supabase.from("tapasya_progress").upsert(
        {
          user_id: user.id,
          series_id: seriesId,
          day_number: dayNumber,
          completed: true,
          completed_at: new Date().toISOString(),
          journal_entry: journalEntry || null,
        },
        { onConflict: "user_id,series_id,day_number" }
      );
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["tapasya-progress", vars.seriesId] });
    },
  });
};
