import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { Calendar, BookOpen, Tag } from "lucide-react";
import { format } from "date-fns";

const WeeklySummary = () => {
  const { data: summaries, isLoading } = useQuery({
    queryKey: ["murli-summaries"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("murli_summaries")
        .select("*")
        .eq("is_published", true)
        .order("period_end", { ascending: false })
        .limit(5);
      if (error) throw error;
      return data || [];
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!summaries || summaries.length === 0) {
    return (
      <div className="text-center py-8">
        <Calendar className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
        <p className="text-sm text-muted-foreground font-ui">No summaries published yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {summaries.map((summary, i) => (
        <motion.div
          key={summary.id}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="rounded-2xl border border-border bg-card p-4 shadow-soft"
        >
          <div className="flex items-center gap-2 mb-2">
            <span className={`px-2 py-0.5 rounded-md text-xs font-ui font-medium ${
              summary.period_type === "weekly"
                ? "bg-primary/10 text-primary"
                : "bg-accent/10 text-accent"
            }`}>
              {summary.period_type === "weekly" ? "Weekly" : "Monthly"}
            </span>
            <span className="text-xs text-muted-foreground font-ui">
              {format(new Date(summary.period_start + "T00:00:00"), "MMM d")} – {format(new Date(summary.period_end + "T00:00:00"), "MMM d, yyyy")}
            </span>
          </div>

          <h3 className="text-base font-ui font-semibold text-foreground mb-2">{summary.title}</h3>
          <p className="text-sm font-reading text-foreground/80 leading-relaxed whitespace-pre-line">{summary.content}</p>

          {summary.key_themes && summary.key_themes.length > 0 && (
            <div className="flex items-center gap-1.5 mt-3 flex-wrap">
              <Tag className="w-3 h-3 text-muted-foreground" />
              {summary.key_themes.map((theme: string, j: number) => (
                <span key={j} className="px-2 py-0.5 rounded-md bg-muted text-muted-foreground text-xs font-ui">
                  {theme}
                </span>
              ))}
            </div>
          )}
        </motion.div>
      ))}
    </div>
  );
};

export default WeeklySummary;
