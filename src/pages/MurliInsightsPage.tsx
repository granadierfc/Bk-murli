import { Link, useSearchParams } from "react-router-dom";
import { format } from "date-fns";
import { Sparkles } from "lucide-react";
import MurliLayout from "@/components/murli/MurliLayout";
import MurliInsights from "@/components/MurliInsights";
import { useMurli } from "@/hooks/useMurli";
import { Button } from "@/components/ui/button";

const MurliInsightsPage = () => {
  const [searchParams] = useSearchParams();
  const date = searchParams.get("date") ?? new Date().toISOString().split("T")[0];
  const { data: murli, isLoading } = useMurli(date);

  const displayDate = murli
    ? murli.displayDate
    : format(new Date(`${date}T00:00:00`), "EEEE, do MMMM yyyy");

  return (
    <MurliLayout title="Murli Insights" subtitle={displayDate}>
      {isLoading ? (
        <div className="lotus-card rounded-[28px] p-8 text-center">
          <p className="text-sm font-ui text-muted-foreground">Loading insights...</p>
        </div>
      ) : !murli ? (
        <div className="lotus-card rounded-[28px] p-8 text-center">
          <Sparkles className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground font-ui">Insights will appear when this Murli is available.</p>
          <Link to="/murli/calendar">
            <Button variant="outline" size="sm" className="mt-3 rounded-xl font-ui">Open Calendar</Button>
          </Link>
        </div>
      ) : (
        <div className="rounded-[24px] border border-border bg-card p-5">
          <MurliInsights metadata={murli?.metadata ?? null} teachings={murli?.teachings ?? null} />
        </div>
      )}
    </MurliLayout>
  );
};

export default MurliInsightsPage;
