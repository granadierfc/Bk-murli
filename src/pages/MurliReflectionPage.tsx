import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useState } from "react";
import { format } from "date-fns";
import { BrainCircuit, Sparkles } from "lucide-react";

import MurliLayout from "@/components/murli/MurliLayout";
import MurliQuiz from "@/components/MurliQuiz";
import MurliReflectionFeed from "@/components/MurliReflectionFeed";
import { Button } from "@/components/ui/button";
import { useMurli } from "@/hooks/useMurli";
import { cn } from "@/lib/utils";

type ReflectionView = "feed" | "quiz";

const reflectionViews: Array<{
  value: ReflectionView;
  label: string;
  icon: typeof Sparkles;
}> = [
  { value: "feed", label: "Feed", icon: Sparkles },
  { value: "quiz", label: "Quiz", icon: BrainCircuit },
];

const MurliReflectionPage = () => {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const date = searchParams.get("date") ?? new Date().toISOString().split("T")[0];
  const inferredViewFromPath: ReflectionView =
    location.pathname === "/murli/quiz"
      ? "quiz"
      : "feed";
  const initialView = (searchParams.get("view") as ReflectionView | null) ?? inferredViewFromPath;
  const [activeView, setActiveView] = useState<ReflectionView>(
    reflectionViews.some((view) => view.value === initialView) ? initialView : "feed",
  );
  const { data: murli, isLoading } = useMurli(date);

  const displayDate = murli
    ? murli.displayDate
    : format(new Date(`${date}T00:00:00`), "EEEE, do MMMM yyyy");

  return (
    <MurliLayout title="Murli Reflection" subtitle={displayDate}>
      {isLoading ? (
        <div className="lotus-card rounded-[28px] p-8 text-center">
          <p className="text-sm font-ui text-muted-foreground">Loading reflection space...</p>
        </div>
      ) : !murli ? (
        <div className="lotus-card rounded-[28px] p-8 text-center">
          <Sparkles className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground font-ui">Reflection opens when the Murli is available for this date.</p>
          <Link to="/murli/calendar">
            <Button variant="outline" size="sm" className="mt-3 rounded-xl font-ui">Open Calendar</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-[20px] border border-border bg-card px-3 py-3">
            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {reflectionViews.map((view) => (
                <button
                  key={view.value}
                  onClick={() => setActiveView(view.value)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-ui font-medium whitespace-nowrap transition-all",
                    activeView === view.value
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <view.icon className="w-4 h-4" />
                  {view.label}
                </button>
              ))}
            </div>
          </div>

          {activeView === "feed" && <MurliReflectionFeed murli={murli} />}

          {activeView === "quiz" && (
            <div className="rounded-[24px] border border-border bg-card p-3 sm:p-4">
              <MurliQuiz murliId={murli.id} murliDate={murli.murli_date} />
            </div>
          )}
        </div>
      )}
    </MurliLayout>
  );
};

export default MurliReflectionPage;
