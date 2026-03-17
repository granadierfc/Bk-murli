import { Flame, BookOpen, Clock, Trophy, LogIn, Repeat2, CalendarCheck2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { format, differenceInCalendarDays, parseISO } from "date-fns";

const ReadingStats = () => {
  const { user } = useAuth();

  const { data: progressRows } = useQuery({
    queryKey: ["reading-progress-all", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reading_progress")
        .select("*")
        .eq("user_id", user!.id)
        .order("murli_date", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  if (!user) {
    return (
      <div className="rounded-lg border border-border bg-card p-6 text-center">
        <LogIn className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
        <p className="text-sm text-muted-foreground font-ui mb-3">
          Sign in to track your reading progress
        </p>
        <Link to="/auth">
          <Button variant="outline" size="sm" className="font-ui">
            Sign In
          </Button>
        </Link>
      </div>
    );
  }

  const rows = progressRows ?? [];
  const completedDates = rows
    .filter((r) => r.completed)
    .map((r) => r.murli_date)
    .sort()
    .reverse();

  const uniqueMurliDays = new Set(rows.map((r) => r.murli_date));
  const totalReads = completedDates.length;
  const totalSessions = rows.reduce((sum, row) => sum + (row.session_count ?? 0), 0);
  const repeatReads = Math.max(totalSessions - uniqueMurliDays.size, 0);
  const totalSeconds = rows.reduce((s, r) => s + (r.time_spent_seconds ?? 0), 0);
  const avgSeconds = totalReads > 0 ? Math.round(totalSeconds / totalReads) : 0;
  const avgTime = avgSeconds >= 60 ? `${Math.round(avgSeconds / 60)} min` : `${avgSeconds}s`;

  let currentStreak = 0;
  let longestStreak = 0;
  if (completedDates.length > 0) {
    const today = new Date();
    const sortedAsc = [...completedDates].sort();
    const uniqueDates = [...new Set(sortedAsc)];

    let streak = 0;
    let checkDate = today;
    for (let i = uniqueDates.length - 1; i >= 0; i--) {
      const d = parseISO(uniqueDates[i]);
      const diff = differenceInCalendarDays(checkDate, d);
      if (diff <= 1) {
        streak++;
        checkDate = d;
      } else {
        break;
      }
    }
    currentStreak = streak;

    let best = 1;
    let run = 1;
    for (let i = 1; i < uniqueDates.length; i++) {
      const diff = differenceInCalendarDays(parseISO(uniqueDates[i]), parseISO(uniqueDates[i - 1]));
      if (diff === 1) {
        run++;
        best = Math.max(best, run);
      } else {
        run = 1;
      }
    }
    longestStreak = uniqueDates.length > 0 ? best : 0;
  }

  const stats = [
    { icon: BookOpen, label: "Completed Reads", value: String(totalReads), color: "text-primary" },
    { icon: Repeat2, label: "Reading Sessions", value: String(totalSessions), color: "text-accent" },
    { icon: CalendarCheck2, label: "Revisits", value: String(repeatReads), color: "text-golden" },
    { icon: Clock, label: "Avg. Time", value: avgTime, color: "text-muted-foreground" },
    { icon: Flame, label: "Current Streak", value: `${currentStreak} days`, color: "text-accent" },
    { icon: Trophy, label: "Longest Streak", value: `${longestStreak} days`, color: "text-primary" },
  ];

  const recentActivity = rows.slice(0, 10).map((r) => ({
    date: format(parseISO(r.murli_date), "MMMM d"),
    time: r.time_spent_seconds >= 60
      ? `${Math.round(r.time_spent_seconds / 60)} min`
      : `${r.time_spent_seconds}s`,
    mode: r.reading_mode === "quick" ? "Quick" : "Full",
    completed: r.completed,
    sessions: r.session_count ?? 0,
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-border bg-card p-3 shadow-soft text-center"
          >
            <stat.icon className={`w-5 h-5 mx-auto mb-1.5 ${stat.color}`} />
            <p className="text-lg font-semibold font-ui text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground font-ui">{stat.label}</p>
          </div>
        ))}
      </div>

      {recentActivity.length > 0 && (
        <div>
          <h3 className="text-lg font-ui font-semibold text-foreground mb-3">
            Recent Activity
          </h3>
          <div className="space-y-2">
            {recentActivity.map((entry, i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-2xl border border-border bg-card p-3"
              >
                <div>
                  <span className="text-sm font-ui text-foreground block">{entry.date}</span>
                  <span className="text-xs text-muted-foreground font-ui">
                    {entry.sessions} session{entry.sessions !== 1 ? "s" : ""} on this Murli
                  </span>
                </div>
                <div className="flex items-center gap-3 text-sm text-muted-foreground font-ui">
                  <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs">
                    {entry.mode}
                  </span>
                  <span>{entry.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {rows.length === 0 && (
        <p className="text-sm text-muted-foreground font-ui text-center py-4">
          Start reading a Murli to see your stats here.
        </p>
      )}
    </div>
  );
};

export default ReadingStats;
