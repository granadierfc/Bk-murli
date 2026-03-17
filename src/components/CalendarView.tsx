import { useEffect, useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { format, addMonths, subMonths, setMonth as setDateMonth, setYear } from "date-fns";
import { BookOpen, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import { useMurliDates } from "@/hooks/useMurli";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

interface CalendarViewProps {
  onSelectDate?: (date: Date) => void;
}

const CalendarView = ({ onSelectDate }: CalendarViewProps) => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [month, setMonth] = useState<Date>(new Date());
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const { user } = useAuth();

  // Fetch available murli dates
  const { data: murliDates = [] } = useMurliDates();

  // Fetch reading progress for the user
  const { data: readProgress = [] } = useQuery({
    queryKey: ["reading-progress-dates", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data } = await supabase
        .from("reading_progress")
        .select("murli_date, completed, time_spent_seconds")
        .eq("user_id", user.id);
      return data ?? [];
    },
    enabled: !!user,
  });

  const { data: notes = [] } = useQuery({
    queryKey: ["calendar-user-notes", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("user_notes")
        .select("murli_id, content, updated_at")
        .eq("user_id", user.id);
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user,
  });

  const availableDates = murliDates.map((m) => new Date(m.murli_date + "T00:00:00"));
  const readDates = readProgress.filter((r) => r.completed).map((r) => new Date(r.murli_date + "T00:00:00"));
  const progressMap = new Map(readProgress.map((r) => [r.murli_date, r]));
  const murliMap = new Map(murliDates.map((m) => [m.murli_date, m]));
  const noteMap = new Map(
    notes.flatMap((note) => {
      const murli = murliDates.find((entry) => entry.id === note.murli_id);
      return murli ? [[murli.murli_date, note] as const] : [];
    }),
  );
  const noteDates = Array.from(noteMap.keys()).map((date) => new Date(`${date}T00:00:00`));

  useEffect(() => {
    if (murliDates.length === 0) return;
    const todayString = new Date().toISOString().split("T")[0];
    const todayMurli = murliDates.find((entry) => entry.murli_date === todayString);
    const initialDate = todayMurli
      ? new Date(`${todayMurli.murli_date}T00:00:00`)
      : new Date(`${murliDates[0].murli_date}T00:00:00`);

    setSelectedDate((current) => current ?? initialDate);
    setMonth(initialDate);
  }, [murliDates]);

  const handleSelect = (date: Date | undefined) => {
    setSelectedDate(date);
  };

  const selectedDateStr = selectedDate ? selectedDate.toISOString().split("T")[0] : null;
  const selectedMurli = selectedDateStr ? murliMap.get(selectedDateStr) : null;
  const selectedProgress = selectedDateStr ? progressMap.get(selectedDateStr) : null;
  const selectedNote = selectedDateStr ? noteMap.get(selectedDateStr) : null;

  const modifiers = {
    hasRead: readDates,
    available: availableDates,
    hasNotes: noteDates,
  };

  const modifiersStyles = {
    hasRead: {
      backgroundColor: "hsl(var(--primary) / 0.15)",
      color: "hsl(var(--primary))",
      fontWeight: 600,
    },
    available: {
      backgroundColor: "hsl(var(--muted) / 0.5)",
    },
    hasNotes: {
      boxShadow: "inset 0 -3px 0 hsl(var(--accent) / 0.7)",
    },
  };

  const currentYear = month.getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between rounded-xl border border-border bg-card p-3">
        <button onClick={() => setMonth(subMonths(month, 1))} className="p-2 rounded-lg hover:bg-accent transition-colors">
          <ChevronLeft className="w-5 h-5 text-foreground" />
        </button>
        <button onClick={() => setShowMonthPicker(!showMonthPicker)} className="font-ui font-semibold text-foreground hover:text-primary transition-colors text-base">
          {format(month, "MMMM yyyy")}
        </button>
        <button onClick={() => setMonth(addMonths(month, 1))} className="p-2 rounded-lg hover:bg-accent transition-colors">
          <ChevronRight className="w-5 h-5 text-foreground" />
        </button>
      </div>

      {showMonthPicker && (
        <div className="rounded-xl border border-border bg-card p-4 space-y-4">
          <div className="flex items-center justify-center gap-2">
            {years.map((year) => (
              <button
                key={year}
                onClick={() => setMonth(setYear(month, year))}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-sm font-ui transition-colors",
                  year === currentYear ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent"
                )}
              >
                {year}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {MONTHS.map((m, index) => (
              <button
                key={m}
                onClick={() => { setMonth(setDateMonth(month, index)); setShowMonthPicker(false); }}
                className={cn(
                  "px-3 py-2 rounded-lg text-sm font-ui transition-colors",
                  index === month.getMonth() ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-accent"
                )}
              >
                {m.slice(0, 3)}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-center">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={handleSelect}
          month={month}
          onMonthChange={setMonth}
          modifiers={modifiers}
          modifiersStyles={modifiersStyles}
          className={cn(
            "rounded-xl border border-border bg-card p-4 pointer-events-auto",
            "[&_.rdp-day]:h-10 [&_.rdp-day]:w-10",
            "[&_.rdp-head_cell]:text-muted-foreground [&_.rdp-head_cell]:font-ui"
          )}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 text-sm font-ui rounded-xl border border-border bg-card px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-primary/20" />
          <span className="text-muted-foreground">Read</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-muted" />
          <span className="text-muted-foreground">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-accent/60" />
          <span className="text-muted-foreground">Notes</span>
        </div>
      </div>

      {selectedDate && (
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="font-ui font-semibold text-foreground mb-2">
            {format(selectedDate, "EEEE, MMMM d, yyyy")}
          </h3>

          {selectedMurli ? (
            <div className="space-y-3">
              <p className="text-sm font-ui font-medium text-foreground">{selectedMurli.title}</p>
              {selectedProgress && (
                <div className="flex items-center gap-4 text-sm text-muted-foreground font-ui">
                  <div className="flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-primary" />
                    <span>{selectedProgress.completed ? "Completed" : "In progress"}</span>
                  </div>
                  {selectedProgress.time_spent_seconds > 0 && (
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4" />
                      <span>{Math.round(selectedProgress.time_spent_seconds / 60)} min</span>
                    </div>
                  )}
                </div>
              )}
              {selectedNote && (
                <div className="rounded-xl border border-border bg-muted/25 p-3">
                  <div className="mb-2 text-xs font-ui text-muted-foreground">
                    Saved note for this day
                  </div>
                  <p className="text-sm font-reading text-foreground whitespace-pre-line line-clamp-4">
                    {selectedNote.content}
                  </p>
                </div>
              )}
              <div className="grid gap-2 sm:grid-cols-1">
                <button
                  onClick={() => onSelectDate?.(selectedDate)}
                  className="w-full mt-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-ui font-medium text-sm hover:bg-primary/90 transition-colors"
                >
                  {selectedProgress?.completed ? "Read Again" : "Read Murli"}
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground font-ui">No Murli available for this date</p>
          )}
        </div>
      )}
    </div>
  );
};

export default CalendarView;
