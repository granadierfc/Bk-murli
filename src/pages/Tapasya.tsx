import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Flame, CheckCircle, Clock, ChevronRight, Sparkles, CalendarDays, BookOpenText } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useTapasyaSeriesList, useTapasyaProgress } from "@/hooks/useTapasya";
import TapasyaLayout from "@/components/tapasya/TapasyaLayout";

const Tapasya = () => {
  const { data: seriesList = [], isLoading } = useTapasyaSeriesList();

  return (
    <TapasyaLayout
      title="Tapasya Journeys"
      subtitle="Choose a journey, then move day by day inside a focused space."
    >
      <div className="soft-panel rounded-[34px] p-6 sm:p-7 mb-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold font-ui text-foreground">Tapasya Journeys</h2>
            <p className="mt-2 text-sm text-muted-foreground font-reading max-w-2xl">
              Enter a day-wise journey with practice, reading, discussion, and steady check-ins.
            </p>
          </div>
          <span className="story-chip rounded-full px-3 py-1 text-[11px] font-ui font-medium text-muted-foreground">
            Choose a journey and continue from the next open day
          </span>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-ui text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-background/80 px-3 py-1.5">
            <CalendarDays className="w-3.5 h-3.5" />
            Follow day by day
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-background/80 px-3 py-1.5">
            <BookOpenText className="w-3.5 h-3.5" />
            Read and practice
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-background/80 px-3 py-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Reflect deeply
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="soft-panel rounded-[28px] p-8 text-center">
          <p className="text-sm text-muted-foreground font-ui">Loading journeys...</p>
        </div>
      ) : seriesList.length === 0 ? (
        <div className="soft-panel rounded-[28px] p-8 text-center">
          <Flame className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground font-ui">No tapasya series available yet.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {seriesList.map((series) => (
            <SeriesCard key={series.id} series={series} />
          ))}
        </div>
      )}
    </TapasyaLayout>
  );
};

const SeriesCard = ({ series }: { series: any }) => {
  const { user } = useAuth();
  const { data: progress = [] } = useTapasyaProgress(user ? series.id : undefined);
  const completedDays = progress.filter((p: any) => p.completed).length;

  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
      <Link
        to={`/tapasya/${series.id}`}
        className="action-card block rounded-[28px] p-5 transition-all duration-200"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-block px-2 py-0.5 rounded-full bg-accent/10 text-accent text-[10px] font-ui font-semibold uppercase tracking-wider">
                {series.topic}
              </span>
              <span className="flex items-center gap-1 text-[10px] text-muted-foreground font-ui">
                <Clock className="w-3 h-3" />
                {series.duration_days} days
              </span>
            </div>
            <h3 className="font-ui font-semibold text-foreground text-base truncate">{series.title}</h3>
            <p className="text-xs text-muted-foreground font-reading mt-2 line-clamp-2">{series.description}</p>

            {user && completedDays > 0 && (
              <div className="mt-2 flex items-center gap-2">
                <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-accent transition-all"
                    style={{ width: `${(completedDays / series.duration_days) * 100}%` }}
                  />
                </div>
                <span className="text-[10px] font-ui text-muted-foreground whitespace-nowrap">
                  {completedDays}/{series.duration_days}
                </span>
                {completedDays === series.duration_days && (
                  <CheckCircle className="w-3.5 h-3.5 text-accent flex-shrink-0" />
                )}
              </div>
            )}
          </div>
          <div className="rounded-full bg-background/90 p-2">
            <ChevronRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default Tapasya;
