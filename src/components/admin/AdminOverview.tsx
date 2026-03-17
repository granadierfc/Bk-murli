import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, MessageSquare, Clock, CheckCircle, Flame } from "lucide-react";

const AdminOverview = () => {
  const { data: murliCount = 0 } = useQuery({
    queryKey: ["admin-murli-count"],
    queryFn: async () => {
      const { count } = await supabase
        .from("murlis")
        .select("*", { count: "exact", head: true });
      return count ?? 0;
    },
  });

  const { data: pendingCount = 0 } = useQuery({
    queryKey: ["admin-pending-count"],
    queryFn: async () => {
      const { count } = await supabase
        .from("qa_submissions")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending");
      return count ?? 0;
    },
  });

  const { data: approvedCount = 0 } = useQuery({
    queryKey: ["admin-approved-count"],
    queryFn: async () => {
      const { count } = await supabase
        .from("qa_submissions")
        .select("*", { count: "exact", head: true })
        .eq("status", "approved");
      return count ?? 0;
    },
  });

  const { data: totalSubmissionCount = 0 } = useQuery({
    queryKey: ["admin-total-submissions"],
    queryFn: async () => {
      const { count } = await supabase
        .from("qa_submissions")
        .select("*", { count: "exact", head: true });
      return count ?? 0;
    },
  });

  const { data: tapasyaDiscussionCount = 0 } = useQuery({
    queryKey: ["admin-tapasya-discussions"],
    queryFn: async () => {
      const { count } = await supabase
        .from("qa_submissions")
        .select("*", { count: "exact", head: true })
        .eq("context_type", "tapasya");
      return count ?? 0;
    },
  });

  const { data: recentMurlis = [] } = useQuery({
    queryKey: ["admin-recent-murlis"],
    queryFn: async () => {
      const { data } = await supabase
        .from("murlis")
        .select("id, murli_date, title, is_published")
        .order("murli_date", { ascending: false })
        .limit(5);
      return data ?? [];
    },
  });

  const stats = [
    { label: "Total Murlis", value: murliCount, icon: BookOpen, color: "text-primary" },
    { label: "Pending Reviews", value: pendingCount, icon: Clock, color: "text-accent" },
    { label: "Approved Posts", value: approvedCount, icon: CheckCircle, color: "text-primary" },
    { label: "Total Submissions", value: totalSubmissionCount, icon: MessageSquare, color: "text-muted-foreground" },
    { label: "Tapasya Posts", value: tapasyaDiscussionCount, icon: Flame, color: "text-accent" },
  ];

  return (
    <div className="space-y-6">
      <div className="admin-shell-card rounded-[28px] p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-primary font-ui font-semibold">Overview</p>
            <h3 className="mt-2 text-xl font-ui font-semibold text-foreground">What needs attention today</h3>
            <p className="mt-2 text-sm font-reading text-muted-foreground">
              Keep an eye on pending reviews, Murli publishing, and how much discussion is happening across the app.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="admin-stat-card rounded-[24px]">
            <CardContent className="pt-5 pb-4">
              <div className="flex items-center gap-3">
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
                <div>
                  <p className="text-2xl font-semibold font-ui text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground font-ui">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="admin-shell-card rounded-[28px]">
        <CardHeader>
          <CardTitle className="font-ui text-base">Recent Murlis</CardTitle>
        </CardHeader>
        <CardContent>
          {recentMurlis.length === 0 ? (
            <p className="text-sm text-muted-foreground font-ui">No Murlis uploaded yet.</p>
          ) : (
            <div className="space-y-3">
              {recentMurlis.map((m) => (
                <div key={m.id} className="flex items-center justify-between py-3 border-b border-border/70 last:border-0">
                  <div>
                    <p className="text-sm font-medium font-ui text-foreground">{m.title}</p>
                    <p className="text-xs text-muted-foreground font-ui">{m.murli_date}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-ui ${
                    m.is_published
                      ? "bg-primary/10 text-primary"
                      : "bg-muted text-muted-foreground"
                  }`}>
                    {m.is_published ? "Published" : "Draft"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminOverview;
