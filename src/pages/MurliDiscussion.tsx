import { Link, useSearchParams } from "react-router-dom";
import { format } from "date-fns";
import MurliLayout from "@/components/murli/MurliLayout";
import QASection from "@/components/QASection";
import { useMurli } from "@/hooks/useMurli";
import { MessageCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

const MurliDiscussion = () => {
  const [searchParams] = useSearchParams();
  const date = searchParams.get("date") ?? new Date().toISOString().split("T")[0];
  const { data: murli } = useMurli(date);

  const displayDate = murli
    ? murli.displayDate
    : format(new Date(`${date}T00:00:00`), "EEEE, do MMMM yyyy");

  return (
    <MurliLayout title="Murli Discussion" subtitle={displayDate}>
      {!murli ? (
        <div className="lotus-card rounded-[28px] p-8 text-center">
          <MessageCircle className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground font-ui">Discussion opens when the Murli is available for this date.</p>
          <Link to="/murli/calendar">
            <Button variant="outline" size="sm" className="mt-3 rounded-xl font-ui">Open Calendar</Button>
          </Link>
        </div>
      ) : (
        <>
      <div className="rounded-[20px] border border-border bg-card px-4 py-3 mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-[10px] font-ui font-semibold uppercase tracking-[0.18em] text-foreground">
            <MessageCircle className="w-3.5 h-3.5" />
            Reflection Room
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-background px-3 py-1 text-[10px] font-ui font-medium text-muted-foreground">
            <ShieldCheck className="w-3.5 h-3.5" />
            Moderated discussion
          </span>
        </div>
        <p className="mt-3 text-sm font-reading text-muted-foreground">
          Share one extraction, ask one subtle question, or join an approved reply thread for this day&apos;s Murli.
        </p>
      </div>

      <div className="rounded-[24px] border border-border bg-card p-5">
        <QASection murliDate={date} murliId={murli?.id} />
      </div>
        </>
      )}
    </MurliLayout>
  );
};

export default MurliDiscussion;
