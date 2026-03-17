import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Flame } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { differenceInCalendarDays, parseISO, subDays, format } from "date-fns";
import { motion } from "framer-motion";

const ReadingStreak = () => {
  const { user } = useAuth();

  const { data: progressRows } = useQuery({
    queryKey: ["reading-progress-all", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reading_progress")
        .select("murli_date, completed")
        .eq("user_id", user!.id)
        .eq("completed", true)
        .order("murli_date", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  if (!user) return null;

  const completedDates = new Set(
    (progressRows ?? []).map((r) => r.murli_date)
  );

  // Current streak
  let currentStreak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const checkDate = subDays(today, i);
    const dateStr = format(checkDate, "yyyy-MM-dd");
    if (completedDates.has(dateStr)) {
      currentStreak++;
    } else if (i > 0) {
      break;
    }
  }

  // Last 14 days for visual tracker
  const last14Days = Array.from({ length: 14 }, (_, i) => {
    const date = subDays(today, 13 - i);
    const dateStr = format(date, "yyyy-MM-dd");
    return {
      date,
      dateStr,
      completed: completedDates.has(dateStr),
      label: format(date, "EEE").charAt(0),
      isToday: i === 13,
    };
  });

  const flameColor =
    currentStreak >= 30
      ? "text-orange-500"
      : currentStreak >= 7
      ? "text-amber-500"
      : currentStreak >= 3
      ? "text-yellow-500"
      : "text-muted-foreground";

  const streakMessage =
    currentStreak >= 30
      ? "Incredible dedication! 🔥"
      : currentStreak >= 7
      ? "Amazing streak! Keep going!"
      : currentStreak >= 3
      ? "You're building momentum!"
      : currentStreak >= 1
      ? "Great start! Come back tomorrow."
      : "Read today's Murli to start a streak!";

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4 space-y-4">
        {/* Streak Header */}
        <div className="flex items-center gap-4">
          <motion.div
            animate={currentStreak > 0 ? { scale: [1, 1.15, 1] } : {}}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            className={`rounded-full p-3 ${
              currentStreak > 0
                ? "bg-gradient-to-br from-amber-500/20 to-orange-500/20"
                : "bg-muted"
            }`}
          >
            <Flame className={`w-7 h-7 ${flameColor}`} />
          </motion.div>
          <div>
            <p className="text-3xl font-bold text-foreground font-ui leading-none">
              {currentStreak}
            </p>
            <p className="text-sm text-muted-foreground font-ui">
              day{currentStreak !== 1 ? "s" : ""} streak
            </p>
          </div>
          <p className="ml-auto text-xs text-muted-foreground font-ui max-w-[140px] text-right">
            {streakMessage}
          </p>
        </div>

        {/* 14-day tracker */}
        <div>
          <p className="text-xs text-muted-foreground font-ui mb-2">Last 14 days</p>
          <div className="flex gap-1.5">
            {last14Days.map((day) => (
              <div key={day.dateStr} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className={`w-full aspect-square rounded-md transition-colors ${
                    day.completed
                      ? "bg-primary shadow-sm"
                      : day.isToday
                      ? "bg-muted border-2 border-dashed border-primary/40"
                      : "bg-muted/50"
                  }`}
                />
                <span
                  className={`text-[10px] font-ui ${
                    day.isToday ? "text-primary font-semibold" : "text-muted-foreground"
                  }`}
                >
                  {day.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Streak milestones */}
        <div className="flex gap-2">
          {[3, 7, 14, 30].map((milestone) => (
            <div
              key={milestone}
              className={`flex-1 rounded-lg py-1.5 text-center text-xs font-ui font-medium transition-colors ${
                currentStreak >= milestone
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "bg-muted/30 text-muted-foreground"
              }`}
            >
              {milestone}d
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default ReadingStreak;
