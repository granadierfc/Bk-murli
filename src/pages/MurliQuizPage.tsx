import { Link, useSearchParams } from "react-router-dom";
import { format } from "date-fns";
import { BrainCircuit, Sparkles } from "lucide-react";
import MurliLayout from "@/components/murli/MurliLayout";
import MurliQuiz from "@/components/MurliQuiz";
import { useMurli } from "@/hooks/useMurli";
import { Button } from "@/components/ui/button";

const MurliQuizPage = () => {
  const [searchParams] = useSearchParams();
  const date = searchParams.get("date") ?? new Date().toISOString().split("T")[0];
  const { data: murli, isLoading } = useMurli(date);

  const displayDate = murli
    ? murli.displayDate
    : format(new Date(`${date}T00:00:00`), "EEEE, do MMMM yyyy");

  return (
    <MurliLayout title="Murli Quiz" subtitle={displayDate}>
      <div className="lotus-card rounded-[24px] p-4 mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-[10px] font-ui font-semibold uppercase tracking-[0.18em] text-primary">
            <BrainCircuit className="w-3.5 h-3.5" />
            Daily Quiz
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-background/80 px-3 py-1 text-[10px] font-ui font-medium text-muted-foreground">
            <Sparkles className="w-3.5 h-3.5" />
            Reflect and recall
          </span>
        </div>
        <p className="mt-3 text-sm font-reading text-muted-foreground">
          Use the quiz as a gentle recap of the day&apos;s Murli. You can also suggest thoughtful questions for admin review.
        </p>
      </div>

      {isLoading ? (
        <div className="lotus-card rounded-[28px] p-8 text-center">
          <p className="text-sm font-ui text-muted-foreground">Loading quiz...</p>
        </div>
      ) : !murli ? (
        <div className="lotus-card rounded-[28px] p-8 text-center">
          <BrainCircuit className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground font-ui">No Murli available for this date.</p>
          <Link to="/murli/calendar">
            <Button variant="outline" size="sm" className="mt-3 rounded-xl font-ui">Open Calendar</Button>
          </Link>
        </div>
      ) : (
        <div className="lotus-card rounded-[28px] p-2 sm:p-4">
          <MurliQuiz murliId={murli.id} />
        </div>
      )}
    </MurliLayout>
  );
};

export default MurliQuizPage;
