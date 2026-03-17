import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useEffect } from "react";
import { format } from "date-fns";
import { BookOpen } from "lucide-react";
import MurliLayout from "@/components/murli/MurliLayout";
import MurliReader from "@/components/MurliReader";
import { useMurli, useMurliDates } from "@/hooks/useMurli";
import { Button } from "@/components/ui/button";

const MurliHome = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const date = searchParams.get("date") ?? new Date().toISOString().split("T")[0];
  const { data: murli, isLoading } = useMurli(date);
  const { data: murliDates = [], isLoading: isDatesLoading } = useMurliDates();

  useEffect(() => {
    if (isLoading || isDatesLoading) return;
    if (murli || murliDates.length === 0) return;

    const requestedDate = searchParams.get("date");
    const latestAvailableDate = murliDates[0]?.murli_date;

    if (!requestedDate && latestAvailableDate && latestAvailableDate !== date) {
      navigate(`/murli?date=${latestAvailableDate}`, { replace: true });
    }
  }, [date, isDatesLoading, isLoading, murli, murliDates, navigate, searchParams]);

  const displayDate = murli
    ? murli.displayDate
    : format(new Date(`${date}T00:00:00`), "EEEE, do MMMM yyyy");

  return (
    <MurliLayout title={murli?.title ?? "Daily Murli"} subtitle={displayDate}>
      {isLoading ? (
        <div className="lotus-card rounded-[28px] p-8 text-center">
          <p className="text-sm font-ui text-muted-foreground">Loading Murli...</p>
        </div>
      ) : !murli ? (
        <div className="lotus-card rounded-[28px] p-8 text-center">
          <BookOpen className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground font-ui">No Murli available for this date.</p>
          <Link to="/murli/calendar">
            <Button variant="outline" size="sm" className="mt-3 rounded-xl font-ui">Open Calendar</Button>
          </Link>
        </div>
      ) : (
        <MurliReader murli={murli} />
      )}
    </MurliLayout>
  );
};

export default MurliHome;
