import { Link, useSearchParams } from "react-router-dom";
import { format } from "date-fns";
import { PenLine } from "lucide-react";
import MurliLayout from "@/components/murli/MurliLayout";
import UserNotes from "@/components/UserNotes";
import { useMurli } from "@/hooks/useMurli";
import { Button } from "@/components/ui/button";

const MurliNotesPage = () => {
  const [searchParams] = useSearchParams();
  const date = searchParams.get("date") ?? new Date().toISOString().split("T")[0];
  const { data: murli, isLoading } = useMurli(date);

  const displayDate = murli
    ? murli.displayDate
    : format(new Date(`${date}T00:00:00`), "EEEE, do MMMM yyyy");

  return (
    <MurliLayout title="Murli Notes" subtitle={displayDate}>
      {isLoading ? (
        <div className="lotus-card rounded-[28px] p-8 text-center">
          <p className="text-sm font-ui text-muted-foreground">Loading notes...</p>
        </div>
      ) : !murli ? (
        <div className="lotus-card rounded-[28px] p-8 text-center">
          <PenLine className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground font-ui">No Murli available for this date.</p>
          <Link to="/murli/calendar">
            <Button variant="outline" size="sm" className="mt-3 rounded-xl font-ui">Open Calendar</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="lotus-card rounded-[24px] p-4">
            <p className="text-sm font-reading text-muted-foreground">
              Write your own learnings from today&apos;s Murli so you can return to them later from the calendar.
            </p>
          </div>
          <div className="lotus-card rounded-[28px] p-5">
            <UserNotes murliId={murli.id} />
          </div>
        </div>
      )}
    </MurliLayout>
  );
};

export default MurliNotesPage;
