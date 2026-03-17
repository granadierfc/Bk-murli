import MurliLayout from "@/components/murli/MurliLayout";
import ReadingStreak from "@/components/ReadingStreak";
import ReadingStats from "@/components/ReadingStats";
import PersonalQuizStats from "@/components/PersonalQuizStats";
import WeeklySummary from "@/components/WeeklySummary";
import QuizLeaderboard from "@/components/QuizLeaderboard";
import { Calendar, Sparkles } from "lucide-react";

const MurliStats = () => {
  return (
    <MurliLayout title="Murli Stats" subtitle="A separate space for habit, progress, and summaries.">
      <div className="space-y-6">
        <div className="lotus-card rounded-[24px] p-4">
          <div className="flex items-start gap-3 rounded-2xl bg-background/80 px-4 py-3">
            <Sparkles className="w-4 h-4 text-primary mt-0.5" />
            <p className="text-sm font-reading text-muted-foreground">
              Review progress here when you want reflection and pattern-tracking, while keeping the reader itself simple.
            </p>
          </div>
        </div>

        <ReadingStreak />

        <div className="lotus-card rounded-[28px] p-5">
          <h3 className="text-xl font-ui font-semibold text-foreground mb-4">Your Reading Journey</h3>
          <ReadingStats />
        </div>

        <div className="lotus-card rounded-[28px] p-5">
          <PersonalQuizStats />
        </div>

        <div className="lotus-card rounded-[28px] p-5">
          <h3 className="text-xl font-ui font-semibold text-foreground mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Weekly & Monthly Summaries
          </h3>
          <WeeklySummary />
        </div>

        <div className="lotus-card rounded-[28px] p-5">
          <QuizLeaderboard />
        </div>
      </div>
    </MurliLayout>
  );
};

export default MurliStats;
