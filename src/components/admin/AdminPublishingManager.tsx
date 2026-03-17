import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, isFuture, startOfMonth, endOfMonth } from "date-fns";
import { CalendarDays, CheckCircle2, CircleDashed, Sparkles } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AdminMurliUpload from "@/components/admin/AdminMurliUpload";
import AdminQuizManager from "@/components/admin/AdminQuizManager";

const AdminPublishingManager = ({
  canManageMurlis,
  canManageQuizzes,
}: {
  canManageMurlis: boolean;
  canManageQuizzes: boolean;
}) => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [visibleMonth, setVisibleMonth] = useState<Date>(new Date());
  const [activePanel, setActivePanel] = useState<"murli" | "quick" | "quiz" | null>("murli");
  const selectedDateString = useMemo(() => format(selectedDate, "yyyy-MM-dd"), [selectedDate]);

  const monthRange = useMemo(
    () => ({
      start: format(startOfMonth(visibleMonth), "yyyy-MM-dd"),
      end: format(endOfMonth(visibleMonth), "yyyy-MM-dd"),
    }),
    [visibleMonth],
  );

  const { data: dayStatus } = useQuery({
    queryKey: ["admin-publishing-day", selectedDateString],
    queryFn: async () => {
      const { data: murli } = await supabase
        .from("murlis")
        .select("id, title, is_published")
        .eq("murli_date", selectedDateString)
        .maybeSingle();

      if (!murli) {
        return {
          murli: null,
          fullCards: 0,
          quickCards: 0,
          quiz: null,
        };
      }

      const [{ data: sections }, { data: quizzes }] = await Promise.all([
        supabase.from("murli_sections").select("id, is_quick_read").eq("murli_id", murli.id),
        supabase
          .from("quizzes")
          .select("id, is_published, status, source")
          .eq("murli_id", murli.id)
          .eq("source", "admin")
          .order("created_at", { ascending: false })
          .limit(1),
      ]);

      return {
        murli,
        fullCards: (sections ?? []).filter((section) => !section.is_quick_read).length,
        quickCards: (sections ?? []).filter((section) => section.is_quick_read).length,
        quiz: quizzes?.[0] ?? null,
      };
    },
  });

  const { data: monthStatuses = {} } = useQuery({
    queryKey: ["admin-publishing-month", monthRange.start, monthRange.end],
    queryFn: async () => {
      const { data: murlis } = await supabase
        .from("murlis")
        .select("id, murli_date")
        .gte("murli_date", monthRange.start)
        .lte("murli_date", monthRange.end);

      if (!murlis || murlis.length === 0) return {};

      const murliIds = murlis.map((murli) => murli.id);
      const [{ data: sections }, { data: quizzes }] = await Promise.all([
        supabase.from("murli_sections").select("murli_id, is_quick_read").in("murli_id", murliIds),
        supabase.from("quizzes").select("murli_id, source").in("murli_id", murliIds).eq("source", "admin"),
      ]);

      return murlis.reduce<Record<string, { murli: boolean; quick: boolean; quiz: boolean }>>((acc, murli) => {
        const relatedSections = (sections ?? []).filter((section) => section.murli_id === murli.id);
        const hasQuick = relatedSections.some((section) => section.is_quick_read);
        const hasQuiz = (quizzes ?? []).some((quiz) => quiz.murli_id === murli.id);
        acc[murli.murli_date] = {
          murli: relatedSections.some((section) => !section.is_quick_read),
          quick: hasQuick,
          quiz: hasQuiz,
        };
        return acc;
      }, {});
    },
  });

  const visibilityLabel = !dayStatus?.murli
    ? "No Murli yet"
    : dayStatus.murli.is_published
      ? isFuture(selectedDate)
        ? "Scheduled"
        : "Live"
      : "Draft";

  const statusItems = [
    {
      label: "Murli",
      ready: Boolean(dayStatus?.murli),
      value: dayStatus?.murli ? "Uploaded" : "Missing",
      detail: dayStatus?.fullCards ? `${dayStatus.fullCards} cards` : "Upload the main Murli",
      action: dayStatus?.murli ? "Edit" : "Upload",
      panel: "murli" as const,
      visible: canManageMurlis,
    },
    {
      label: "Quick Read",
      ready: Boolean(dayStatus?.quickCards),
      value: dayStatus?.quickCards ? "Uploaded" : "Missing",
      detail: dayStatus?.quickCards ? `${dayStatus.quickCards} cards` : "Upload the quick read file",
      action: dayStatus?.quickCards ? "Edit" : "Upload",
      panel: "quick" as const,
      visible: canManageMurlis,
    },
    {
      label: "Quiz",
      ready: Boolean(dayStatus?.quiz),
      value: dayStatus?.quiz ? "Uploaded" : "Missing",
      detail: dayStatus?.quiz ? "Quiz ready" : "Upload the quiz file",
      action: dayStatus?.quiz ? "Edit" : "Upload",
      panel: "quiz" as const,
      visible: canManageQuizzes,
    },
  ].filter((item) => item.visible);

  return (
    <div className="space-y-6">
      <Card className="admin-shell-card section-halo rounded-[30px]">
        <CardHeader>
          <CardTitle className="font-ui text-base flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-primary" />
            Daily Publishing
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-6 lg:grid-cols-[320px,1fr]">
          <div className="rounded-[24px] border border-border/70 bg-background/85 p-3">
            <Calendar
              mode="single"
              selected={selectedDate}
              month={visibleMonth}
              onMonthChange={setVisibleMonth}
              onSelect={(date) => date && setSelectedDate(date)}
              className="p-0"
              components={{
                DayContent: ({ date }) => {
                  const key = format(date, "yyyy-MM-dd");
                  const status = monthStatuses[key];

                  return (
                    <div className="flex h-full w-full flex-col items-center justify-center">
                      <span>{date.getDate()}</span>
                      <span className="mt-0.5 flex items-center gap-0.5">
                        <span className={`h-1.5 w-1.5 rounded-full ${status?.murli ? "bg-primary" : "bg-border/70"}`} />
                        <span className={`h-1.5 w-1.5 rounded-full ${status?.quick ? "bg-emerald-400" : "bg-border/70"}`} />
                        <span className={`h-1.5 w-1.5 rounded-full ${status?.quiz ? "bg-sky-400" : "bg-border/70"}`} />
                      </span>
                    </div>
                  );
                },
              }}
            />
            <div className="mt-3 flex flex-wrap gap-3 px-1">
              <span className="flex items-center gap-1.5 text-[11px] font-ui text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                Murli
              </span>
              <span className="flex items-center gap-1.5 text-[11px] font-ui text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Quick
              </span>
              <span className="flex items-center gap-1.5 text-[11px] font-ui text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                Quiz
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-primary font-ui font-semibold">Selected Day</p>
              <h3 className="mt-2 text-xl font-ui font-semibold text-foreground">{format(selectedDate, "EEEE, do MMMM yyyy")}</h3>
            </div>

            <div className="soft-panel flex flex-wrap gap-2 rounded-[22px] p-2">
              {canManageMurlis && (
                <>
                  <Button
                    type="button"
                    variant={activePanel === "murli" ? "default" : "ghost"}
                    className="font-ui rounded-xl"
                    onClick={() => setActivePanel("murli")}
                  >
                    Murli
                  </Button>
                  <Button
                    type="button"
                    variant={activePanel === "quick" ? "default" : "ghost"}
                    className="font-ui rounded-xl"
                    onClick={() => setActivePanel("quick")}
                  >
                    Quick Read
                  </Button>
                </>
              )}
              {canManageQuizzes && (
                <Button
                  type="button"
                  variant={activePanel === "quiz" ? "default" : "ghost"}
                  className="font-ui rounded-xl"
                  onClick={() => setActivePanel("quiz")}
                >
                  Quiz
                </Button>
              )}
            </div>

            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {statusItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setActivePanel(item.panel)}
                  className="action-card rounded-[24px] px-4 py-4 text-left transition-transform"
                >
                  <div className="flex items-center gap-2">
                    {item.ready ? (
                      <CheckCircle2 className="w-4 h-4 text-primary" />
                    ) : (
                      <CircleDashed className="w-4 h-4 text-muted-foreground" />
                    )}
                    <p className="text-sm font-ui font-medium text-foreground">{item.label}</p>
                  </div>
                  <p className="mt-1 text-xs font-ui text-muted-foreground">{item.value}</p>
                  <p className="mt-1 text-xs font-reading text-muted-foreground">{item.detail}</p>
                  <p className="mt-3 text-xs font-ui text-primary">{item.action}</p>
                </button>
              ))}

              <div className="soft-panel rounded-[24px] px-4 py-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <p className="text-sm font-ui font-medium text-foreground">Visibility</p>
                </div>
                <p className="mt-1 text-xs font-ui text-muted-foreground">{visibilityLabel}</p>
                {dayStatus?.murli?.title && (
                  <div className="mt-3">
                    <p className="text-[11px] font-ui uppercase tracking-[0.16em] text-muted-foreground">Current Murli</p>
                    <p className="mt-1 text-sm font-ui text-foreground">{dayStatus.murli.title}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Badge variant="outline" className="font-ui text-xs">
                        {dayStatus.fullCards} full
                      </Badge>
                      <Badge variant="outline" className="font-ui text-xs">
                        {dayStatus.quickCards} quick
                      </Badge>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {canManageMurlis && (activePanel === "murli" || activePanel === "quick") && (
        <AdminMurliUpload selectedDate={selectedDateString} focusSection={activePanel} />
      )}
      {canManageQuizzes && activePanel === "quiz" && (
        <AdminQuizManager selectedDate={selectedDateString} lockedMurliId={dayStatus?.murli?.id ?? null} />
      )}
    </div>
  );
};

export default AdminPublishingManager;
