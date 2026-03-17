import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, Eye, EyeOff, Trash2 } from "lucide-react";
import { format } from "date-fns";

const AdminSummaryWriter = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [periodType, setPeriodType] = useState<"weekly" | "monthly">("weekly");
  const [periodStart, setPeriodStart] = useState("");
  const [periodEnd, setPeriodEnd] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [keyThemes, setKeyThemes] = useState("");

  const { data: summaries } = useQuery({
    queryKey: ["admin-summaries"],
    queryFn: async () => {
      const { data } = await supabase
        .from("murli_summaries")
        .select("*")
        .order("period_end", { ascending: false })
        .limit(10);
      return data || [];
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase.from("murli_summaries").insert({
        period_type: periodType,
        period_start: periodStart,
        period_end: periodEnd,
        title,
        content,
        key_themes: keyThemes.split(",").map((t) => t.trim()).filter(Boolean),
        created_by: user.id,
        is_published: true,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Summary published!");
      setTitle("");
      setContent("");
      setKeyThemes("");
      setPeriodStart("");
      setPeriodEnd("");
      queryClient.invalidateQueries({ queryKey: ["admin-summaries"] });
      queryClient.invalidateQueries({ queryKey: ["murli-summaries"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const togglePublish = useMutation({
    mutationFn: async ({ id, published }: { id: string; published: boolean }) => {
      await supabase.from("murli_summaries").update({ is_published: !published }).eq("id", id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-summaries"] });
      queryClient.invalidateQueries({ queryKey: ["murli-summaries"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await supabase.from("murli_summaries").delete().eq("id", id);
    },
    onSuccess: () => {
      toast.success("Deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-summaries"] });
    },
  });

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-ui text-base">Write Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <Select value={periodType} onValueChange={(v: "weekly" | "monthly") => setPeriodType(v)}>
              <SelectTrigger className="w-32 font-ui"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
            <Input type="date" value={periodStart} onChange={(e) => setPeriodStart(e.target.value)} className="font-ui" placeholder="Start" />
            <Input type="date" value={periodEnd} onChange={(e) => setPeriodEnd(e.target.value)} className="font-ui" placeholder="End" />
          </div>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Summary title" className="font-ui" />
          <Textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write the summary..." className="font-ui min-h-[120px]" />
          <Input value={keyThemes} onChange={(e) => setKeyThemes(e.target.value)} placeholder="Key themes (comma-separated)" className="font-ui" />
          <Button
            size="sm"
            className="font-ui rounded-xl"
            disabled={!title || !content || !periodStart || !periodEnd || createMutation.isPending}
            onClick={() => createMutation.mutate()}
          >
            Publish Summary
          </Button>
        </CardContent>
      </Card>

      {summaries && summaries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="font-ui text-base">Existing Summaries</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {summaries.map((s) => (
              <div key={s.id} className="flex items-center justify-between p-2 rounded-lg border border-border">
                <div>
                  <p className="text-sm font-ui font-medium text-foreground">{s.title}</p>
                  <p className="text-xs text-muted-foreground font-ui">
                    {s.period_type} · {s.period_start} – {s.period_end}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge variant={s.is_published ? "default" : "outline"} className="text-xs">
                    {s.is_published ? "Live" : "Draft"}
                  </Badge>
                  <Button
                    variant="ghost" size="sm" className="h-7 px-2"
                    onClick={() => togglePublish.mutate({ id: s.id, published: s.is_published })}
                  >
                    {s.is_published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </Button>
                  <Button
                    variant="ghost" size="sm" className="h-7 px-2 text-destructive"
                    onClick={() => deleteMutation.mutate(s.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminSummaryWriter;
