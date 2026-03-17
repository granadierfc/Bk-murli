import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Flame, X, BookOpen } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

interface StreakReminderProps {
  onGoToRead?: () => void;
}

const StreakReminder = ({ onGoToRead }: StreakReminderProps) => {
  const { user } = useAuth();
  const [dismissed, setDismissed] = useState(false);
  const todayStr = format(new Date(), "yyyy-MM-dd");

  const { data: hasReadToday } = useQuery({
    queryKey: ["today-reading-check", user?.id, todayStr],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("reading_progress")
        .select("completed")
        .eq("user_id", user!.id)
        .eq("murli_date", todayStr)
        .eq("completed", true)
        .maybeSingle();
      return !!data;
    },
  });

  const { data: currentStreak } = useQuery({
    queryKey: ["streak-for-reminder", user?.id],
    enabled: !!user && hasReadToday === false,
    queryFn: async () => {
      const { data } = await supabase
        .from("reading_progress")
        .select("murli_date")
        .eq("user_id", user!.id)
        .eq("completed", true)
        .order("murli_date", { ascending: false })
        .limit(60);

      if (!data?.length) return 0;

      const dates = new Set(data.map((r) => r.murli_date));
      let streak = 0;
      const now = new Date();
      // Start from yesterday since today isn't read yet
      for (let i = 1; i < 365; i++) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        if (dates.has(format(d, "yyyy-MM-dd"))) {
          streak++;
        } else {
          break;
        }
      }
      return streak;
    },
  });

  if (!user || dismissed || hasReadToday !== false) return null;

  const streakAtRisk = (currentStreak ?? 0) > 0;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="relative bg-gradient-to-r from-amber-500/15 to-orange-500/15 border border-amber-500/20 rounded-xl p-3.5"
      >
        <button
          onClick={() => setDismissed(true)}
          className="absolute top-2 right-2 p-1 rounded-full hover:bg-muted/50 transition-colors"
        >
          <X className="w-3.5 h-3.5 text-muted-foreground" />
        </button>

        <div className="flex items-center gap-3 pr-6">
          <div className="rounded-full p-2 bg-amber-500/20 shrink-0">
            <Flame className="w-5 h-5 text-amber-500" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold font-ui text-foreground leading-tight">
              {streakAtRisk
                ? `Don't lose your ${currentStreak}-day streak!`
                : "Start a reading streak today!"}
            </p>
            <p className="text-xs text-muted-foreground font-ui mt-0.5">
              {streakAtRisk
                ? "Read today's Murli to keep your streak alive."
                : "Read today's Murli to begin building a habit."}
            </p>
          </div>
          <button
            onClick={onGoToRead}
            className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-ui font-medium hover:bg-primary/90 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Read
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default StreakReminder;
