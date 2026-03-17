import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle, Circle, MessageCircle, Zap, Play, PenLine, CalendarDays, Sparkles, ScrollText, AudioLines, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useTapasyaDays, useTapasyaProgress, useCheckInDay, TapasyaSeries, TapasyaDay } from "@/hooks/useTapasya";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import DiscussionSection from "@/components/DiscussionSection";

interface Props {
  series: TapasyaSeries;
}

const TapasyaSeriesDetail = ({ series }: Props) => {
  const { user } = useAuth();
  const { data: days = [], isLoading } = useTapasyaDays(series.id);
  const { data: progress = [] } = useTapasyaProgress(series.id);
  const checkIn = useCheckInDay();
  const [expandedDay, setExpandedDay] = useState<number | null>(null);
  const [journalText, setJournalText] = useState("");

  const progressMap = new Map(progress.map((p) => [p.day_number, p]));
  const completedCount = progress.filter((p) => p.completed).length;
  const percentComplete = days.length > 0 ? Math.round((completedCount / series.duration_days) * 100) : 0;
  const nextOpenDay = days.find((day) => !progressMap.get(day.day_number)?.completed)?.day_number ?? days[0]?.day_number;

  useEffect(() => {
    if (expandedDay === null && nextOpenDay) {
      setExpandedDay(nextOpenDay);
    }
  }, [expandedDay, nextOpenDay]);

  const handleCheckIn = async (dayNumber: number) => {
    if (!user) {
      toast.error("Please sign in to track progress");
      return;
    }
    try {
      await checkIn.mutateAsync({
        seriesId: series.id,
        dayNumber,
        journalEntry: journalText.trim() || undefined,
      });
      setJournalText("");
      toast.success("Day completed! 🔥");
    } catch {
      toast.error("Failed to save progress");
    }
  };

  if (isLoading) {
    return <div className="text-center py-12"><p className="text-sm text-muted-foreground font-ui">Loading...</p></div>;
  }

  return (
    <div className="space-y-6">
      <div className="soft-panel rounded-[30px] p-5 sm:p-6">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-muted text-foreground text-[10px] font-ui font-semibold uppercase tracking-wider mb-2">
          {series.topic}
        </span>
        <h2 className="font-ui text-2xl font-semibold text-foreground mb-2">{series.title}</h2>
        <p className="text-sm text-muted-foreground font-reading">{series.description}</p>

        <div className="mt-4 flex items-center gap-3">
          <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${percentComplete}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <span className="text-xs font-ui font-medium text-foreground">{percentComplete}%</span>
        </div>
        <p className="text-[10px] text-muted-foreground font-ui mt-1">
          {completedCount} of {series.duration_days} days completed
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-ui text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-background px-3 py-1.5">
            <CalendarDays className="w-3.5 h-3.5" />
            {series.duration_days} day journey
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-background px-3 py-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Reading, practice, reflection
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-background px-3 py-1.5">
            <CheckCircle className="w-3.5 h-3.5" />
            Daily check-ins supported
          </span>
        </div>
      </div>

      {!user && (
        <div className="soft-panel rounded-2xl p-3 text-center">
          <p className="text-xs text-muted-foreground font-ui mb-2">Sign in to track your progress and journal</p>
          <Button size="sm" variant="outline" asChild>
            <Link to="/auth">Sign In</Link>
          </Button>
        </div>
      )}

      {days.length > 0 && (
        <div className="soft-panel rounded-[28px] p-4">
          <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
            <div>
              <p className="text-sm font-ui font-semibold text-foreground">Day Navigator</p>
              <p className="text-xs text-muted-foreground font-ui">
                Jump directly to a tapasya day and continue from where you left off.
              </p>
            </div>
            {nextOpenDay && (
              <Button
                size="sm"
                variant="outline"
                className="rounded-xl font-ui"
                onClick={() => setExpandedDay(nextOpenDay)}
              >
                Open Day {nextOpenDay}
              </Button>
            )}
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-7 gap-2">
            {days.map((day) => {
              const isCompleted = !!progressMap.get(day.day_number)?.completed;
              const isActive = expandedDay === day.day_number;

              return (
                <button
                  key={day.id}
                  onClick={() => setExpandedDay(day.day_number)}
                  className={`rounded-2xl px-2 py-3 text-center transition-all border ${
                    isActive
                      ? "border-primary bg-primary text-primary-foreground shadow-soft"
                      : isCompleted
                      ? "border-accent/20 bg-accent/5 text-accent"
                      : "border-border bg-background/70 text-foreground hover:border-primary/30 hover:bg-primary/5"
                  }`}
                >
                  <span className="block text-[10px] uppercase tracking-[0.2em] font-ui opacity-80">Day</span>
                  <span className="block text-sm font-ui font-semibold">{day.day_number}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {days.length > 0 ? (
        <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
          <div className="timeline-card rounded-[28px] p-4">
            <p className="text-sm font-ui font-semibold text-foreground mb-4">Daily Log</p>
            <div className="space-y-3">
              {days.map((day) => (
                <DayLogItem
                  key={day.id}
                  day={day}
                  progress={progressMap.get(day.day_number)}
                  isActive={expandedDay === day.day_number}
                  onSelect={() => setExpandedDay(day.day_number)}
                />
              ))}
            </div>
          </div>

          <SelectedDayPanel
            day={days.find((entry) => entry.day_number === expandedDay) ?? days[0]}
            progress={progressMap.get(expandedDay ?? days[0]?.day_number)}
            journalText={journalText}
            onJournalChange={setJournalText}
            onCheckIn={() => handleCheckIn(expandedDay ?? days[0].day_number)}
            isCheckingIn={checkIn.isPending}
            isLoggedIn={!!user}
            seriesId={series.id}
          />
        </div>
      ) : (
        <div className="text-center py-8">
          <p className="text-sm text-muted-foreground font-ui">Content coming soon...</p>
        </div>
      )}
    </div>
  );
};

interface SelectedDayPanelProps {
  day: TapasyaDay;
  progress: any;
  journalText: string;
  onJournalChange: (val: string) => void;
  onCheckIn: () => void;
  isCheckingIn: boolean;
  isLoggedIn: boolean;
  seriesId: string;
}

interface DayLogItemProps {
  day: TapasyaDay;
  progress: any;
  isActive: boolean;
  onSelect: () => void;
}

const DayLogItem = ({ day, progress, isActive, onSelect }: DayLogItemProps) => {
  const isCompleted = progress?.completed;

  return (
    <div className={`relative pl-8 ${day.day_number !== 1 ? "-mt-1" : ""}`}>
      <div className="timeline-line absolute left-[13px] top-0 bottom-0 w-px" />
      <button
        onClick={onSelect}
        className={`relative w-full rounded-[22px] border p-4 text-left transition-all ${
          isActive
            ? "border-primary bg-primary/6 shadow-soft"
            : isCompleted
            ? "border-accent/20 bg-accent/5"
            : "border-border/70 bg-background/70 hover:border-primary/25 hover:bg-primary/5"
        }`}
      >
        <div className="absolute left-[-29px] top-5">
          {isCompleted ? (
            <CheckCircle className="w-5 h-5 text-accent relative z-10" />
          ) : (
            <Circle className={`w-5 h-5 relative z-10 fill-background ${isActive ? "text-primary" : "text-muted-foreground/40"}`} />
          )}
        </div>
        <p className="text-[10px] font-ui text-muted-foreground uppercase tracking-wider">Day {day.day_number}</p>
        <p className={`mt-1 text-sm font-ui font-medium ${isCompleted ? "text-accent" : "text-foreground"}`}>{day.title}</p>
        <p className="mt-1 text-xs font-reading text-muted-foreground line-clamp-2">
          {day.practice_task || day.reading_content?.slice(0, 120) || "Open this day to read, reflect, and practice."}
        </p>
      </button>
    </div>
  );
};

const SelectedDayPanel = ({
  day,
  progress,
  journalText,
  onJournalChange,
  onCheckIn,
  isCheckingIn,
  isLoggedIn,
  seriesId,
}: SelectedDayPanelProps) => {
  const isCompleted = progress?.completed;

  return (
    <div className="soft-panel rounded-[30px] p-4 sm:p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-ui text-muted-foreground uppercase tracking-wider">Day {day.day_number}</p>
          <h3 className="mt-1 text-xl font-ui font-semibold text-foreground">{day.title}</h3>
        </div>
        {isCompleted && (
          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-[10px] font-ui font-semibold uppercase tracking-[0.18em] text-foreground">
            <CheckCircle className="w-3.5 h-3.5" />
            Completed
          </span>
        )}
      </div>

      {day.reading_content && (
        <div className="rounded-[24px] border border-border/60 bg-background/70 p-4">
          <div className="flex items-center gap-1.5 mb-2">
            <ScrollText className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-ui font-semibold text-primary uppercase tracking-wider">What was taught</span>
          </div>
          <div className="font-reading text-sm leading-relaxed text-foreground whitespace-pre-line">
            {day.reading_content}
          </div>
        </div>
      )}

      {day.media_url && (
        <div className="rounded-[24px] border border-border/60 bg-background/70 p-4">
          <div className="flex items-center gap-1.5 mb-2">
            <AudioLines className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-ui font-semibold text-primary uppercase tracking-wider">
              {day.media_type === "audio" ? "Audio / Class" : "Video / Class"}
            </span>
          </div>
          <a
            href={day.media_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/10 text-primary text-sm font-ui hover:bg-primary/20 transition-colors"
          >
            <Play className="w-4 h-4" />
            Open Link
          </a>
        </div>
      )}

      {day.discussion_points.length > 0 && (
        <div className="rounded-[24px] border border-border/60 bg-background/70 p-4">
          <div className="flex items-center gap-1.5 mb-2">
            <MessageCircle className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-ui font-semibold text-primary uppercase tracking-wider">Discussion Points</span>
          </div>
          <ul className="space-y-1.5">
            {day.discussion_points.map((point, i) => (
              <li key={i} className="flex gap-2 text-sm font-reading text-foreground">
                <span className="text-accent mt-0.5 flex-shrink-0">●</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {day.practice_task && (
        <div className="rounded-[24px] bg-muted/25 border border-border p-4">
          <div className="flex items-center gap-1.5 mb-1.5">
            <Target className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-ui font-semibold text-primary uppercase tracking-wider">Daily Practice</span>
          </div>
          <p className="text-sm font-reading text-foreground">{day.practice_task}</p>
        </div>
      )}

      <DiscussionSection
        title={`Day ${day.day_number} Discussion`}
        subtitle="Share your reflection, ask a question, or reply after moderation."
        contextType="tapasya"
        tapasyaSeriesId={seriesId}
        tapasyaDayNumber={day.day_number}
      />

      {isLoggedIn && !isCompleted && (
        <div className="space-y-2 pt-2 border-t border-border/50">
          <div className="flex items-center gap-1.5">
            <PenLine className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-xs font-ui text-muted-foreground">Your daily note</span>
          </div>
          <Textarea
            value={journalText}
            onChange={(e) => onJournalChange(e.target.value)}
            placeholder="Write what you practiced or realized today..."
            className="text-sm font-reading min-h-[80px] resize-none"
          />
          <Button
            onClick={onCheckIn}
            disabled={isCheckingIn}
            className="w-full rounded-xl font-ui"
          >
            <CheckCircle className="w-4 h-4 mr-1.5" />
            Mark Day Complete
          </Button>
        </div>
      )}

      {isCompleted && progress?.journal_entry && (
        <div className="rounded-[20px] bg-muted/50 p-3">
          <div className="flex items-center gap-1.5 mb-1.5">
            <PenLine className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-xs font-ui text-muted-foreground">Your Note</span>
          </div>
          <p className="text-sm font-reading text-foreground italic">{progress.journal_entry}</p>
        </div>
      )}
    </div>
  );
};

export default TapasyaSeriesDetail;
