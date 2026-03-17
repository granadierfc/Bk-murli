import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CheckCircle,
  XCircle,
  Flag,
  MessageSquare,
  Edit3,
  Lightbulb,
  HelpCircle,
  Reply,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
  pending: "bg-accent/10 text-accent",
  approved: "bg-primary/10 text-primary",
  rejected: "bg-destructive/10 text-destructive",
  flagged: "bg-muted text-muted-foreground",
};

type Submission = {
  id: string;
  type: string;
  status: string;
  content: string;
  admin_edited_content: string | null;
  admin_answer: string | null;
  created_at: string;
  murli_date: string | null;
  context_type: string;
  parent_id: string | null;
  tapasya_series_id: string | null;
  tapasya_day_number: number | null;
};

const AdminQAModeration = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("pending");
  const [contextFilter, setContextFilter] = useState("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [answerText, setAnswerText] = useState("");
  const [answeringId, setAnsweringId] = useState<string | null>(null);

  const { data: submissions = [], isLoading } = useQuery({
    queryKey: ["admin-qa", filter, contextFilter],
    queryFn: async () => {
      let query = supabase
        .from("qa_submissions")
        .select("*")
        .order("created_at", { ascending: false });
      if (filter !== "all") query = query.eq("status", filter);
      if (contextFilter !== "all") query = query.eq("context_type", contextFilter);
      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []) as Submission[];
    },
  });

  const rootMap = useMemo(
    () => new Map(submissions.map((submission) => [submission.id, submission])),
    [submissions]
  );

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: Record<string, unknown>;
    }) => {
      const { error } = await supabase
        .from("qa_submissions")
        .update({
          ...updates,
          reviewed_by: user?.id,
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-qa"] });
      queryClient.invalidateQueries({ queryKey: ["admin-pending-count"] });
      queryClient.invalidateQueries({ queryKey: ["admin-approved-count"] });
      setEditingId(null);
      setAnsweringId(null);
      toast.success("Submission updated!");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const startEdit = (id: string, content: string) => {
    setEditingId(id);
    setEditContent(content);
    setAnsweringId(null);
  };

  const startAnswer = (id: string, existing: string | null) => {
    setAnsweringId(id);
    setAnswerText(existing ?? "");
    setEditingId(null);
  };

  const getContextLabel = (sub: Submission) => {
    if (sub.context_type === "tapasya") {
      return `Tapasya • Day ${sub.tapasya_day_number ?? "?"}`;
    }
    return `Murli • ${sub.murli_date ?? "Unknown date"}`;
  };

  return (
    <div className="space-y-4">
      <div className="admin-shell-card rounded-[26px] p-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-primary font-ui font-semibold">Moderation</p>
            <h3 className="mt-2 text-lg font-ui font-semibold text-foreground">Review community posts</h3>
            <p className="mt-1.5 text-sm font-reading text-muted-foreground">
              Approve, refine, answer, or reject posts from Murli and Tapasya in one queue.
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-[160px] font-ui bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="flagged">Flagged</SelectItem>
              </SelectContent>
            </Select>

            <Select value={contextFilter} onValueChange={setContextFilter}>
              <SelectTrigger className="w-[160px] font-ui bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All contexts</SelectItem>
                <SelectItem value="murli">Murli</SelectItem>
                <SelectItem value="tapasya">Tapasya</SelectItem>
              </SelectContent>
            </Select>

            <span className="rounded-full bg-background px-3 py-1.5 text-sm text-muted-foreground font-ui border border-border/70">
              {submissions.length} submission{submissions.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground font-ui">Loading...</p>
      ) : submissions.length === 0 ? (
        <p className="text-sm text-muted-foreground font-ui">No submissions found.</p>
      ) : (
        <div className="space-y-4">
          {submissions.map((sub) => {
            const parent = sub.parent_id ? rootMap.get(sub.parent_id) : null;

            return (
              <Card key={sub.id} className="admin-shell-card rounded-[24px]">
                <CardContent className="pt-4 pb-3">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      {sub.type === "extraction" ? (
                        <Lightbulb className="w-4 h-4 text-golden" />
                      ) : (
                        <HelpCircle className="w-4 h-4 text-accent" />
                      )}
                      <span className="text-xs font-semibold font-ui uppercase tracking-wide text-muted-foreground">
                        {sub.type}
                      </span>
                      <Badge variant="secondary" className={`text-xs ${statusColors[sub.status] ?? ""}`}>
                        {sub.status}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {getContextLabel(sub)}
                      </Badge>
                      {sub.parent_id && (
                        <Badge variant="outline" className="text-xs flex items-center gap-1">
                          <Reply className="w-3 h-3" />
                          Reply
                        </Badge>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground font-ui">
                      {new Date(sub.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  {parent && (
                    <div className="mb-3 rounded-xl border border-border bg-muted/30 p-3">
                      <p className="text-[10px] font-ui font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                        In reply to
                      </p>
                      <p className="text-sm font-reading text-foreground/80">
                        {parent.admin_edited_content || parent.content}
                      </p>
                    </div>
                  )}

                  <p className="font-reading text-base leading-relaxed text-foreground mb-3">
                    {sub.admin_edited_content || sub.content}
                  </p>

                  {sub.admin_answer && (
                    <div className="mt-2 pt-2 border-t border-border">
                      <p className="text-xs font-semibold font-ui text-primary uppercase mb-1">
                        Admin Answer
                      </p>
                      <p className="font-reading text-sm text-foreground">{sub.admin_answer}</p>
                    </div>
                  )}

                  {editingId === sub.id && (
                    <div className="mt-3 pt-3 border-t border-border space-y-2">
                      <Textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="min-h-[80px] font-reading text-base resize-none"
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() =>
                            updateMutation.mutate({
                              id: sub.id,
                              updates: { admin_edited_content: editContent, status: "approved" },
                            })
                          }
                        >
                          Save & Approve
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}

                  {answeringId === sub.id && (
                    <div className="mt-3 pt-3 border-t border-border space-y-2">
                      <Textarea
                        value={answerText}
                        onChange={(e) => setAnswerText(e.target.value)}
                        placeholder="Write an admin answer..."
                        className="min-h-[80px] font-reading text-base resize-none"
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() =>
                            updateMutation.mutate({
                              id: sub.id,
                              updates: { admin_answer: answerText, status: "approved" },
                            })
                          }
                        >
                          Save Answer & Approve
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setAnsweringId(null)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}

                  {editingId !== sub.id && answeringId !== sub.id && (
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border flex-wrap">
                      {sub.status !== "approved" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            updateMutation.mutate({ id: sub.id, updates: { status: "approved" } })
                          }
                          className="text-primary font-ui"
                        >
                          <CheckCircle className="w-3.5 h-3.5 mr-1" />
                          Approve
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => startEdit(sub.id, sub.admin_edited_content || sub.content)}
                        className="font-ui"
                      >
                        <Edit3 className="w-3.5 h-3.5 mr-1" />
                        Edit
                      </Button>
                      {sub.type === "question" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => startAnswer(sub.id, sub.admin_answer)}
                          className="font-ui"
                        >
                          <MessageSquare className="w-3.5 h-3.5 mr-1" />
                          Answer
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateMutation.mutate({ id: sub.id, updates: { status: "flagged" } })
                        }
                        className="font-ui"
                      >
                        <Flag className="w-3.5 h-3.5 mr-1" />
                        Flag
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateMutation.mutate({ id: sub.id, updates: { status: "rejected" } })
                        }
                        className="font-ui text-destructive"
                      >
                        <XCircle className="w-3.5 h-3.5 mr-1" />
                        Reject
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <div className="admin-shell-card rounded-[24px] p-4">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-4 h-4 text-primary" />
          <p className="text-sm font-ui font-semibold text-foreground">Moderation flow</p>
        </div>
        <p className="text-xs text-muted-foreground font-ui">
          Approve clean posts directly, edit to refine language, or answer questions before approval. Tapasya and Murli discussions now use the same moderation queue.
        </p>
      </div>
    </div>
  );
};

export default AdminQAModeration;
