import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Send, Lightbulb, HelpCircle, LogIn, Reply, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

type DiscussionType = "extraction" | "question";
type DiscussionContextType = "murli" | "tapasya";

interface DiscussionSectionProps {
  title: string;
  subtitle: string;
  contextType: DiscussionContextType;
  murliDate?: string;
  murliId?: string;
  tapasyaSeriesId?: string;
  tapasyaDayNumber?: number;
}

type SubmissionRow = {
  id: string;
  user_id: string;
  type: string;
  content: string;
  admin_edited_content: string | null;
  admin_answer: string | null;
  status: string;
  likes: number;
  created_at: string;
  parent_id: string | null;
};

const sanitizeDisplayName = (value?: string | null) => {
  const cleaned = (value ?? "").trim();
  if (!cleaned) return "Community member";
  if (/^L{3,}$/i.test(cleaned)) return "Community member";
  return cleaned;
};

const DiscussionSection = ({
  title,
  subtitle,
  contextType,
  murliDate,
  murliId,
  tapasyaSeriesId,
  tapasyaDayNumber,
}: DiscussionSectionProps) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [newPost, setNewPost] = useState("");
  const [postType, setPostType] = useState<DiscussionType>("extraction");
  const [showForm, setShowForm] = useState(false);
  const [replyParentId, setReplyParentId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const queryKey = [
    "discussion",
    contextType,
    murliDate ?? null,
    tapasyaSeriesId ?? null,
    tapasyaDayNumber ?? null,
  ];

  const { data: cards = [], isLoading } = useQuery({
    queryKey,
    queryFn: async () => {
      let query = supabase
        .from("qa_submissions")
        .select("id,user_id,type,content,admin_edited_content,admin_answer,status,likes,created_at,parent_id")
        .eq("context_type", contextType)
        .order("created_at", { ascending: true });

      if (contextType === "murli" && murliDate) {
        query = query.eq("murli_date", murliDate);
      }

      if (contextType === "tapasya" && tapasyaSeriesId && tapasyaDayNumber) {
        query = query
          .eq("tapasya_series_id", tapasyaSeriesId)
          .eq("tapasya_day_number", tapasyaDayNumber);
      }

      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []) as SubmissionRow[];
    },
  });

  const visibleCards = useMemo(() => {
    if (!user) return cards.filter((card) => card.status === "approved");
    return cards;
  }, [cards, user]);

  const profileIds = [...new Set(visibleCards.map((card) => card.user_id))];
  const { data: profiles = [] } = useQuery({
    queryKey: ["discussion-profiles", profileIds],
    queryFn: async () => {
      if (profileIds.length === 0) return [];
      const { data } = await supabase
        .from("profiles")
        .select("user_id, display_name")
        .in("user_id", profileIds);
      return data ?? [];
    },
    enabled: profileIds.length > 0,
  });

  const profileMap = new Map(profiles.map((p) => [p.user_id, sanitizeDisplayName(p.display_name)]));

  const submitMutation = useMutation({
    mutationFn: async ({
      content,
      type,
      parentId,
    }: {
      content: string;
      type: DiscussionType;
      parentId?: string | null;
    }) => {
      if (!user) throw new Error("You must be logged in");

      const payload = {
        user_id: user.id,
        context_type: contextType,
        murli_date: contextType === "murli" ? murliDate ?? null : null,
        murli_id: contextType === "murli" ? murliId ?? null : null,
        tapasya_series_id: contextType === "tapasya" ? tapasyaSeriesId ?? null : null,
        tapasya_day_number: contextType === "tapasya" ? tapasyaDayNumber ?? null : null,
        parent_id: parentId ?? null,
        type,
        content: content.trim(),
      };

      const { error } = await supabase.from("qa_submissions").insert(payload);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Submitted for admin review.");
      setNewPost("");
      setReplyText("");
      setReplyParentId(null);
      setShowForm(false);
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: ["admin-qa"] });
      queryClient.invalidateQueries({ queryKey: ["admin-pending-count"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const cardsByParent = useMemo(() => {
    const map = new Map<string | null, SubmissionRow[]>();
    visibleCards.forEach((card) => {
      const key = card.parent_id ?? null;
      const existing = map.get(key) ?? [];
      existing.push(card);
      map.set(key, existing);
    });
    return map;
  }, [visibleCards]);

  const rootPosts = cardsByParent.get(null) ?? [];

  const getInitial = (name: string) => name.charAt(0).toUpperCase();
  const getTimeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${Math.max(mins, 1)}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  const postReply = (parentId: string) => {
    if (!replyText.trim()) return;
    submitMutation.mutate({
      content: replyText,
      type: "extraction",
      parentId,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-ui font-semibold text-foreground">{title}</h3>
          <p className="text-xs text-muted-foreground font-ui">{subtitle}</p>
        </div>
        {user ? (
          <Button
            onClick={() => {
              setShowForm(!showForm);
              setReplyParentId(null);
            }}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            size="sm"
          >
            <Send className="w-3.5 h-3.5 mr-1.5" />
            Share
          </Button>
        ) : (
          <Button variant="outline" size="sm" asChild>
            <a href="/auth">
              <LogIn className="w-3.5 h-3.5 mr-1.5" />
              Sign in
            </a>
          </Button>
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="rounded-[20px] border border-border bg-muted/30 p-4">
              <div className="flex gap-2 mb-3">
                <button
                  onClick={() => setPostType("extraction")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-ui transition-colors ${
                    postType === "extraction"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  Extraction
                </button>
                <button
                  onClick={() => setPostType("question")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-ui transition-colors ${
                    postType === "question"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  Question
                </button>
              </div>
              <Textarea
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                placeholder={
                  postType === "extraction"
                    ? "Share your reflection or extraction..."
                    : "Ask a question for the community and admins..."
                }
                className="min-h-[88px] font-reading text-base bg-background border-border resize-none"
              />
              <div className="flex items-center justify-between mt-3">
                <p className="text-xs text-muted-foreground font-ui flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Appears after moderation
                </p>
                <Button
                  onClick={() => submitMutation.mutate({ content: newPost, type: postType })}
                  size="sm"
                  disabled={submitMutation.isPending || !newPost.trim()}
                >
                  {submitMutation.isPending ? "Submitting..." : "Submit"}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {isLoading ? (
        <p className="text-sm text-muted-foreground font-ui text-center py-6">Loading discussion...</p>
      ) : rootPosts.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-border bg-muted/20 p-6 text-center">
          <MessageCircle className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground font-ui">
            No approved reflections yet. Start the conversation.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {rootPosts.map((card) => {
            const replies = cardsByParent.get(card.id) ?? [];
            const authorName = card.user_id === user?.id ? "You" : profileMap.get(card.user_id) ?? "Community member";
            const displayContent = card.admin_edited_content || card.content;
            const isPendingOwn = card.status !== "approved";

            return (
              <div key={card.id} className="rounded-[22px] border border-border bg-card p-4">
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold font-ui">
                    {getInitial(authorName)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium font-ui text-foreground truncate">{authorName}</p>
                    <p className="text-[10px] text-muted-foreground">{getTimeAgo(card.created_at)}</p>
                  </div>
                  <span className={`text-[10px] font-ui font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    card.type === "extraction"
                      ? "bg-muted text-foreground"
                      : "bg-secondary text-foreground"
                  }`}>
                    {card.type}
                  </span>
                  {isPendingOwn && (
                    <span className="text-[10px] font-ui font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                      {card.status}
                    </span>
                  )}
                </div>

                <p className="font-reading text-sm leading-relaxed text-foreground">{displayContent}</p>

                {card.admin_answer && (
                  <div className="mt-3 rounded-2xl border border-border bg-muted/40 p-3">
                    <p className="text-[10px] font-semibold font-ui text-primary uppercase tracking-wide mb-1">Admin Answer</p>
                    <p className="font-reading text-sm leading-relaxed text-foreground">{card.admin_answer}</p>
                  </div>
                )}

                <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border">
                  {user && card.status === "approved" && (
                    <button
                      className="flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
                      onClick={() => {
                        setReplyParentId(replyParentId === card.id ? null : card.id);
                        setReplyText("");
                      }}
                    >
                      <Reply className="w-3.5 h-3.5" />
                      <span className="text-xs font-ui">Reply</span>
                    </button>
                  )}
                  <span className="text-xs font-ui text-muted-foreground">
                    {replies.filter((reply) => reply.status === "approved" || reply.user_id === user?.id).length} repl{replies.length === 1 ? "y" : "ies"}
                  </span>
                </div>

                <AnimatePresence>
                  {replyParentId === card.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-3 pt-3 border-t border-border space-y-2">
                        <Textarea
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Add a thoughtful reply..."
                          className="min-h-[72px] font-reading text-base resize-none"
                        />
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="sm" onClick={() => setReplyParentId(null)}>
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => postReply(card.id)}
                            disabled={!replyText.trim() || submitMutation.isPending}
                          >
                            Reply
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {replies.length > 0 && (
                  <div className="mt-3 pl-4 border-l-2 border-border space-y-2">
                    {replies
                      .filter((reply) => reply.status === "approved" || reply.user_id === user?.id)
                      .map((reply) => {
                        const replyAuthor = profileMap.get(reply.user_id) ?? "Anonymous";
                        return (
                          <div key={reply.id} className="rounded-2xl bg-muted/35 px-3 py-3">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-ui font-semibold text-foreground">{replyAuthor}</span>
                              <span className="text-[10px] text-muted-foreground">{getTimeAgo(reply.created_at)}</span>
                              {reply.status !== "approved" && (
                                <span className="text-[10px] font-ui font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                                  {reply.status}
                                </span>
                              )}
                            </div>
                            <p className="font-reading text-sm leading-relaxed text-foreground">
                              {reply.admin_edited_content || reply.content}
                            </p>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="rounded-[20px] bg-muted/20 border border-border p-4">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-4 h-4 text-primary" />
          <p className="text-sm font-ui font-semibold text-foreground">How this space works</p>
        </div>
        <p className="text-xs font-reading text-muted-foreground">
          Reflections and questions are moderated before they become part of the shared discussion. That keeps the space thoughtful, refined, and spiritually useful.
        </p>
      </div>
    </div>
  );
};

export default DiscussionSection;
