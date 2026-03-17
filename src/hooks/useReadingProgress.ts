import { useEffect, useRef, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface ReadingProgress {
  id: string;
  pages_read: number[];
  total_pages: number;
  time_spent_seconds: number;
  completed: boolean;
  last_page: number;
  session_count: number;
}

export const useReadingProgress = (murliDate: string, readingMode: "full" | "quick", totalPages: number) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const saveTimer = useRef<ReturnType<typeof setTimeout>>();
  const sessionRecorded = useRef(false);
  const localState = useRef({ pagesRead: new Set<number>(), timeSpent: 0, lastPage: 0 });

  const queryKey = ["reading-progress", user?.id, murliDate, readingMode];

  const { data: progress } = useQuery({
    queryKey,
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from("reading_progress")
        .select("*")
        .eq("user_id", user.id)
        .eq("murli_date", murliDate)
        .eq("reading_mode", readingMode)
        .maybeSingle();
      if (error) throw error;
      if (data) {
        localState.current.pagesRead = new Set(data.pages_read);
        localState.current.timeSpent = data.time_spent_seconds;
        localState.current.lastPage = data.last_page;
      }
      return data as ReadingProgress | null;
    },
    enabled: !!user,
  });

  const sessionMutation = useMutation({
    mutationFn: async (existingProgress: ReadingProgress | null) => {
      if (!user) return;

      if (existingProgress?.id) {
        const { error } = await supabase
          .from("reading_progress")
          .update({
            session_count: (existingProgress.session_count ?? 0) + 1,
          })
          .eq("id", existingProgress.id);
        if (error) throw error;
        return;
      }

      const { error } = await supabase.from("reading_progress").insert({
        user_id: user.id,
        murli_date: murliDate,
        reading_mode: readingMode,
        total_pages: totalPages,
        session_count: 1,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  const upsertMutation = useMutation({
    mutationFn: async (updates: {
      pages_read: number[];
      time_spent_seconds: number;
      last_page: number;
      completed: boolean;
    }) => {
      if (!user) return;
      const payload = {
        user_id: user.id,
        murli_date: murliDate,
        reading_mode: readingMode,
        total_pages: totalPages,
        ...updates,
      };

      if (progress?.id) {
        const { error } = await supabase
          .from("reading_progress")
          .update(updates)
          .eq("id", progress.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("reading_progress")
          .insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  // Debounced save
  const scheduleSave = useCallback(() => {
    if (!user) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      const state = localState.current;
      const pagesArr = Array.from(state.pagesRead).sort((a, b) => a - b);
      upsertMutation.mutate({
        pages_read: pagesArr,
        time_spent_seconds: state.timeSpent,
        last_page: state.lastPage,
        completed: pagesArr.length >= totalPages,
      });
    }, 2000);
  }, [user, totalPages, upsertMutation]);

  const markPageRead = useCallback((pageIndex: number) => {
    localState.current.pagesRead.add(pageIndex);
    localState.current.lastPage = pageIndex;
    scheduleSave();
  }, [scheduleSave]);

  const updateTime = useCallback((seconds: number) => {
    localState.current.timeSpent = seconds;
    // Don't schedule save on every tick — save happens on page change
  }, []);

  useEffect(() => {
    sessionRecorded.current = false;
  }, [murliDate, readingMode, user?.id]);

  useEffect(() => {
    if (!user || sessionRecorded.current || progress === undefined) return;

    const sessionKey = `murli-session:${user.id}:${murliDate}:${readingMode}`;
    if (window.sessionStorage.getItem(sessionKey)) {
      sessionRecorded.current = true;
      return;
    }

    sessionRecorded.current = true;
    window.sessionStorage.setItem(sessionKey, "1");
    sessionMutation.mutate(progress);
  }, [murliDate, progress, readingMode, sessionMutation, user]);

  // Save on unmount
  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      if (!user) return;
      const state = localState.current;
      const pagesArr = Array.from(state.pagesRead).sort((a, b) => a - b);
      // Fire and forget on unmount
      supabase
        .from("reading_progress")
        .upsert({
          user_id: user.id,
          murli_date: murliDate,
          reading_mode: readingMode,
          total_pages: totalPages,
          pages_read: pagesArr,
          time_spent_seconds: state.timeSpent,
          last_page: state.lastPage,
          completed: pagesArr.length >= totalPages,
        }, { onConflict: "user_id,murli_date,reading_mode" })
        .then(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    progress,
    pagesRead: progress?.pages_read ?? [],
    lastPage: progress?.last_page ?? 0,
    completed: progress?.completed ?? false,
    sessionCount: progress?.session_count ?? 0,
    timeSpent: progress?.time_spent_seconds ?? 0,
    markPageRead,
    updateTime,
  };
};
