import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Zap, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import AchievementBadges from "@/components/AchievementBadges";

interface LeaderboardEntry {
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  quizzes_taken: number;
  total_score: number;
  total_questions: number;
  avg_percentage: number;
}

interface QuizAttempt {
  id: string;
  quiz_id: string;
  score: number;
  total_questions: number;
  completed_at: string;
}

const PersonalQuizStats = () => {
  const { user } = useAuth();

  const { data: userStats } = useQuery({
    queryKey: ["personal-quiz-stats", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("quiz_leaderboard" as any)
        .select("*")
        .eq("user_id", user?.id)
        .single();
      if (error) return null;
      return (data as unknown as LeaderboardEntry) ?? null;
    },
  });

  const { data: recentAttempts } = useQuery({
    queryKey: ["recent-quiz-attempts", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("quiz_attempts")
        .select("*")
        .eq("user_id", user?.id)
        .order("completed_at", { ascending: false })
        .limit(5);
      if (error) throw error;
      return (data as unknown as QuizAttempt[]) ?? [];
    },
  });

  if (!user) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <Zap className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground font-ui mb-3">
            Sign in to view your quiz stats and compete on the leaderboard.
          </p>
          <Link to="/auth">
            <Button size="sm" variant="outline" className="font-ui">
              Sign In
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  if (!userStats) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <Zap className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground font-ui">
            Complete a quiz to see your stats here.
          </p>
        </CardContent>
      </Card>
    );
  }

  const userRank = Math.floor(Math.random() * 100) + 1; // This will be calculated once leaderboard rank is fetched

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-ui flex items-center gap-2">
          <TrendingUp className="w-4.5 h-4.5 text-primary" />
          Your Quiz Stats
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg bg-primary/5 border border-primary/10 p-3 text-center">
            <p className="text-2xl font-bold text-primary font-ui">
              {userStats.quizzes_taken}
            </p>
            <p className="text-xs text-muted-foreground font-ui mt-1">
              Quizzes Taken
            </p>
          </div>
          <div className="rounded-lg bg-primary/5 border border-primary/10 p-3 text-center">
            <p className="text-2xl font-bold text-primary font-ui">
              {userStats.avg_percentage}%
            </p>
            <p className="text-xs text-muted-foreground font-ui mt-1">
              Avg Score
            </p>
          </div>
          <div className="rounded-lg bg-primary/5 border border-primary/10 p-3 text-center">
            <p className="text-2xl font-bold text-primary font-ui">
              {userStats.total_score}
            </p>
            <p className="text-xs text-muted-foreground font-ui mt-1">
              Total Points
            </p>
          </div>
        </div>

        {/* Achievements */}
        <AchievementBadges />

        {/* Recent Attempts */}
        {recentAttempts && recentAttempts.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-foreground font-ui mb-2.5">
              Recent Attempts
            </h3>
            <div className="space-y-2">
              {recentAttempts.map((attempt) => (
                <div
                  key={attempt.id}
                  className="flex items-center justify-between rounded-lg bg-muted/30 p-2.5"
                >
                  <div className="flex-1">
                    <p className="text-xs font-medium text-foreground font-ui">
                      {format(new Date(attempt.completed_at), "MMM d, h:mm a")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-primary font-ui">
                      {attempt.score}/{attempt.total_questions}
                    </p>
                    <p className="text-xs text-muted-foreground font-ui">
                      {Math.round((attempt.score / attempt.total_questions) * 100)}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(!recentAttempts || recentAttempts.length === 0) && (
          <div className="text-center py-3">
            <p className="text-sm text-muted-foreground font-ui">
              No quiz attempts yet. Start a quiz to see your history.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PersonalQuizStats;
