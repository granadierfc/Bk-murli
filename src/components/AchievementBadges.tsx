import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Trophy, Star, Award, Flame, BookOpen } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface Achievement {
  type: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  unlockedAt?: string;
}

const achievements: Record<string, Achievement> = {
  first_read: {
    type: "first_read",
    title: "First Read",
    description: "Read your first Murli",
    icon: <BookOpen className="w-5 h-5" />,
  },
  first_quiz: {
    type: "first_quiz",
    title: "First Quiz",
    description: "Completed your first quiz",
    icon: <Star className="w-5 h-5" />,
  },
  quizzes_10: {
    type: "quizzes_10",
    title: "Quiz Master",
    description: "Completed 10 quizzes",
    icon: <Trophy className="w-5 h-5" />,
  },
  perfect_score: {
    type: "perfect_score",
    title: "Perfect Score",
    description: "Achieved a perfect score",
    icon: <Award className="w-5 h-5" />,
  },
  streak_7: {
    type: "streak_7",
    title: "Week Warrior",
    description: "7-day reading streak",
    icon: <Flame className="w-5 h-5" />,
  },
  streak_30: {
    type: "streak_30",
    title: "Monthly Master",
    description: "30-day reading streak",
    icon: <Flame className="w-5 h-5" />,
  },
  reads_50: {
    type: "reads_50",
    title: "Devoted Reader",
    description: "Read 50 Murlis",
    icon: <BookOpen className="w-5 h-5" />,
  },
};

const AchievementBadges = () => {
  const { user } = useAuth();

  const { data: unlockedAchievements } = useQuery({
    queryKey: ["user-achievements", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_achievements")
        .select("achievement_type, unlocked_at")
        .eq("user_id", user?.id);
      if (error) throw error;
      return data ?? [];
    },
  });

  if (!user || !unlockedAchievements?.length) {
    return null;
  }

  const unlockedSet = new Set(unlockedAchievements.map((a) => a.achievement_type));
  const displayAchievements = Object.values(achievements).filter((a) =>
    unlockedSet.has(a.type)
  );

  if (!displayAchievements.length) {
    return null;
  }

  return (
    <div>
      <h3 className="text-sm font-medium text-foreground font-ui mb-3">
        Achievements Unlocked
      </h3>
      <div className="flex gap-3 flex-wrap">
        <TooltipProvider>
          {displayAchievements.map((achievement) => (
            <Tooltip key={achievement.type}>
              <TooltipTrigger asChild>
                <div className="rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 border border-primary/30 p-3 flex items-center justify-center cursor-help hover:shadow-sm transition-shadow">
                  <div className="text-primary">{achievement.icon}</div>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <div className="text-center">
                  <p className="font-medium">{achievement.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {achievement.description}
                  </p>
                </div>
              </TooltipContent>
            </Tooltip>
          ))}
        </TooltipProvider>
      </div>
    </div>
  );
};

export default AchievementBadges;
