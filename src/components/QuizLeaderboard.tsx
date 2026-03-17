
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Trophy, Medal, Award, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface LeaderboardEntry {
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  quizzes_taken: number;
  total_score: number;
  total_questions: number;
  avg_percentage: number;
}

const rankIcons = [
  <Trophy className="w-5 h-5 text-yellow-500" />,
  <Medal className="w-5 h-5 text-gray-400" />,
  <Award className="w-5 h-5 text-amber-600" />,
];

const QuizLeaderboard = () => {
  const { data: leaderboard, isLoading } = useQuery({
    queryKey: ["quiz-leaderboard"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("quiz_leaderboard" as any)
        .select("*")
        .limit(20);
      if (error) throw error;
      return (data as unknown as LeaderboardEntry[]) ?? [];
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!leaderboard?.length) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <Trophy className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground font-ui">
            No quiz attempts yet. Be the first to take a quiz!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-ui flex items-center gap-2">
          <Trophy className="w-4.5 h-4.5 text-primary" />
          Quiz Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent className="px-0 pb-2">
        <div className="space-y-0.5">
          {leaderboard.map((entry, index) => (
            <div
              key={entry.user_id}
              className={`flex items-center gap-3 px-6 py-2.5 transition-colors ${
                index < 3 ? "bg-primary/5" : "hover:bg-muted/50"
              }`}
            >
              {/* Rank */}
              <div className="w-8 flex-shrink-0 flex items-center justify-center">
                {index < 3 ? (
                  rankIcons[index]
                ) : (
                  <span className="text-sm font-medium text-muted-foreground font-ui">
                    {index + 1}
                  </span>
                )}
              </div>

              {/* Avatar */}
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                {entry.avatar_url ? (
                  <img
                    src={entry.avatar_url}
                    alt=""
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <User className="w-4 h-4 text-muted-foreground" />
                )}
              </div>

              {/* Name & quizzes taken */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground font-ui truncate">
                  {entry.display_name || "Anonymous"}
                </p>
                <p className="text-xs text-muted-foreground font-ui">
                  {entry.quizzes_taken} quiz{entry.quizzes_taken !== 1 ? "zes" : ""}
                </p>
              </div>

              {/* Score */}
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-semibold text-foreground font-ui">
                  {entry.total_score}/{entry.total_questions}
                </p>
                <p className="text-xs text-muted-foreground font-ui">
                  {entry.avg_percentage}%
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default QuizLeaderboard;
