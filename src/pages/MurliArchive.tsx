import { useNavigate } from "react-router-dom";
import MurliLayout from "@/components/murli/MurliLayout";
import CalendarView from "@/components/CalendarView";
import { CalendarDays, Compass } from "lucide-react";

const MurliArchive = () => {
  const navigate = useNavigate();

  return (
    <MurliLayout title="Murli Calendar" subtitle="Choose a date, then open that Murli in the reader.">
      <div className="lotus-card rounded-[24px] p-4 mb-4">
        <div className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-[10px] font-ui font-semibold uppercase tracking-[0.18em] text-primary mb-3">
          <CalendarDays className="w-3.5 h-3.5" />
          Calendar
        </div>
        <div className="flex items-start gap-3 rounded-2xl bg-background/80 px-4 py-3">
          <Compass className="w-4 h-4 text-primary mt-0.5" />
          <p className="text-sm font-reading text-muted-foreground">
            Pick any date and jump straight back into that Murli without crowding the main reading screen.
          </p>
        </div>
      </div>
      <div className="lotus-card rounded-[28px] p-5">
        <CalendarView
          onSelectDate={(date) => {
            navigate(`/murli?date=${date.toISOString().split("T")[0]}`);
          }}
        />
      </div>
    </MurliLayout>
  );
};

export default MurliArchive;
