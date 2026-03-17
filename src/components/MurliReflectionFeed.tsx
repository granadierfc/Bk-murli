import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Lightbulb, LogIn, MessageCircle, Quote, Send, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import type { FullMurli } from "@/data/mockMurli";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type ReflectionType = "extraction" | "question";

type SubmissionRow = {
  id: string;
  user_id: string;
  type: string;
  content: string;
  admin_edited_content: string | null;
  admin_answer: string | null;
  status: string;
  created_at: string;
  parent_id: string | null;
};

type FeedItem =
  | {
      id: string;
      kind: "insight";
      label: string;
      title: string;
      content: string;
    }
  | {
      id: string;
      kind: "post";
      post: SubmissionRow;
      author: string;
      replies: SubmissionRow[];
    };

const sanitizeReflectionText = (value: string) =>
  value
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/^\s*LLLL\s*/i, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const sanitizeDisplayName = (value?: string | null) => {
  const cleaned = (value ?? "").trim();
  if (!cleaned) return "Community member";
  if (/^L{3,}$/i.test(cleaned)) return "Community member";
  return cleaned;
};

const MurliReflectionFeed = ({ murli }: { murli: FullMurli }) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isLocalMurli = murli.id.startsWith("local-");
  const [newPost, setNewPost] = useState("");
  const [postType, setPostType] = useState<ReflectionType>("question");
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const [replyParentId, setReplyParentId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const queryKey = ["reflection-feed", murli.murli_date];

  const { data: cards = [], isLoading, error } = useQuery({
    queryKey,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("qa_submissions")
        .select("id,user_id,type,content,admin_edited_content,admin_answer,status,created_at,parent_id")
        .eq("context_type", "murli")
        .eq("murli_date", murli.murli_date)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as SubmissionRow[];
    },
  });

  const visibleCards = useMemo(() => {
    if (!user) return cards.filter((card) => card.status === "approved");
    return cards.filter((card) => card.status === "approved" || card.user_id === user.id);
  }, [cards, user]);

  const profileIds = [...new Set(visibleCards.map((card) => card.user_id))];
  const { data: profiles = [] } = useQuery({
    queryKey: ["reflection-profiles", profileIds],
    queryFn: async () => {
      if (profileIds.length === 0) return [];
      const { data } = await supabase.from("profiles").select("user_id, display_name").in("user_id", profileIds);
      return data ?? [];
    },
    enabled: profileIds.length > 0,
  });

  const profileMap = new Map(
    profiles.map((profile) => [profile.user_id, sanitizeDisplayName(profile.display_name)]),
  );

  const submitMutation = useMutation({
    mutationFn: async ({
      content,
      type,
      parentId,
    }: {
      content: string;
      type: ReflectionType;
      parentId?: string | null;
    }) => {
      if (!user) throw new Error("You must be logged in");
      const cleanedContent = sanitizeReflectionText(content);
      if (!cleanedContent) throw new Error("Please write something before submitting.");

      const { error } = await supabase.from("qa_submissions").insert({
        user_id: user.id,
        context_type: "murli",
        murli_date: murli.murli_date,
        murli_id: isLocalMurli ? null : murli.id,
        parent_id: parentId ?? null,
        type,
        content: cleanedContent,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Submitted for admin review.");
      setNewPost("");
      setReplyText("");
      setReplyParentId(null);
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: ["admin-qa"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const insightItems = useMemo<FeedItem[]>(() => {
    const items: FeedItem[] = [];

    if (murli.metadata?.summary) {
      items.push({
        id: "summary",
        kind: "insight",
        label: "Insight",
        title: "Today's Understanding",
        content: murli.metadata.summary,
      });
    }

    if (murli.teachings?.extracted_teachings?.length) {
      items.push({
        id: "teachings",
        kind: "insight",
        label: "Insight",
        title: "Main Points",
        content: murli.teachings.extracted_teachings.map((item) => `• ${item}`).join("\n"),
      });
    }

    if (murli.metadata?.key_quotes?.length) {
      items.push({
        id: "quotes",
        kind: "insight",
        label: "Insight",
        title: "Key Quotes",
        content: murli.metadata.key_quotes.map((item) => `"${item}"`).join("\n\n"),
      });
    }

    if (murli.teachings?.question_prompts?.length) {
      items.push({
        id: "prompts",
        kind: "insight",
        label: "Insight",
        title: "Questions To Sit With",
        content: murli.teachings.question_prompts.map((item) => `• ${item}`).join("\n"),
      });
    }

    return items;
  }, [murli.metadata, murli.teachings]);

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

  const feedItems = useMemo<FeedItem[]>(() => {
    const rootPosts = cardsByParent.get(null) ?? [];
    const postItems: FeedItem[] = rootPosts.map((post) => ({
      id: post.id,
      kind: "post",
      post,
      author: post.user_id === user?.id ? "You" : profileMap.get(post.user_id) ?? "Community member",
      replies: (cardsByParent.get(post.id) ?? []).filter((reply) => reply.status === "approved" || reply.user_id === user?.id),
    }));
    return [...insightItems, ...postItems];
  }, [cardsByParent, insightItems, profileMap, user?.id]);

  const getTimeAgo = (dateString: string) => {
    const diff = Date.now() - new Date(dateString).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${Math.max(mins, 1)}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <div className="space-y-4">
      <div className="editor-panel rounded-[24px] p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-ui text-sm font-semibold text-foreground">Reflection Feed</p>
            <p className="mt-1 text-xs font-ui text-muted-foreground">
              Ask one question or share one distilled takeaway from today&apos;s Murli.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="story-chip rounded-full px-3 py-1 text-[10px] font-ui font-medium text-muted-foreground">
              Moderated space
            </span>
            <span className="story-chip rounded-full px-3 py-1 text-[10px] font-ui font-medium text-muted-foreground">
              Questions and insights together
            </span>
          </div>
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-2">
          <button
            onClick={() => setPostType("question")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-ui transition-colors",
              postType === "question" ? "bg-primary text-primary-foreground" : "bg-background text-muted-foreground",
            )}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Ask Question
          </button>
          <button
            onClick={() => setPostType("extraction")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-ui transition-colors",
              postType === "extraction" ? "bg-secondary text-secondary-foreground" : "bg-background text-muted-foreground",
            )}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            Share Insight
          </button>
        </div>

        {user ? (
          <>
            <Textarea
              value={newPost}
              onChange={(event) => setNewPost(event.target.value)}
              placeholder={postType === "question" ? "Ask a question from today's Murli..." : "Share one clean insight from today's Murli..."}
              className="min-h-[88px] font-reading text-base bg-background border-border resize-none"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="sentences"
              spellCheck={false}
            />
            <div className="mt-3 flex items-center justify-between">
              <p className="text-xs text-muted-foreground font-ui flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                Visible after moderation
              </p>
              <Button
                onClick={() => submitMutation.mutate({ content: newPost, type: postType })}
                disabled={submitMutation.isPending || !newPost.trim()}
                size="sm"
              >
                <Send className="w-3.5 h-3.5 mr-1.5" />
                Submit
              </Button>
            </div>
          </>
        ) : (
          <Button variant="outline" size="sm" asChild>
            <a href="/auth">
              <LogIn className="w-3.5 h-3.5 mr-1.5" />
              Sign in to contribute
            </a>
          </Button>
        )}
      </div>

      {isLoading ? (
        <p className="py-6 text-center text-sm text-muted-foreground font-ui">Loading reflections...</p>
      ) : error ? (
        <div className="rounded-[24px] border border-dashed border-destructive/30 bg-destructive/5 p-6 text-center">
          <p className="text-sm font-ui text-destructive">Could not load reflections right now.</p>
        </div>
      ) : feedItems.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-border bg-muted/20 p-6 text-center">
          <MessageCircle className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground font-ui">Nothing has been added yet for this Murli.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {feedItems.map((item) => {
            const isExpanded = expandedItem === item.id;
            const isInsight = item.kind === "insight";
            const label = isInsight
              ? item.label
              : item.post.type === "question"
                ? "Question"
                : "Insight";
            const accentClasses = isInsight || (item.kind === "post" && item.post.type === "extraction")
              ? "bg-secondary text-secondary-foreground"
              : "bg-primary text-primary-foreground";

            return (
              <div key={item.id} className="feed-card rounded-[24px] transition-all duration-200">
                <button
                  onClick={() => setExpandedItem(isExpanded ? null : item.id)}
                  className="w-full px-4 py-4 text-left sm:px-5"
                >
                  <div className="flex items-start gap-3">
                    <span className={cn("mt-0.5 inline-flex rounded-full px-2.5 py-1 text-[10px] font-ui font-semibold uppercase tracking-[0.18em]", accentClasses)}>
                      {label}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-ui font-semibold leading-relaxed text-foreground sm:text-[0.96rem]">
                        {item.kind === "insight" ? item.title : sanitizeReflectionText(item.post.admin_edited_content || item.post.content)}
                      </p>
                      <p className="mt-1 text-[11px] font-ui text-muted-foreground">
                        {item.kind === "insight"
                          ? "Murli insight"
                          : `${item.author} • ${getTimeAgo(item.post.created_at)}${item.replies.length > 0 ? ` • ${item.replies.length} answers` : ""}`}
                      </p>
                    </div>
                    <ChevronDown className={cn("mt-0.5 h-4 w-4 text-muted-foreground transition-transform", isExpanded && "rotate-180")} />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-border/80 px-4 py-4 sm:px-5">
                        {item.kind === "insight" ? (
                          <div className="space-y-3">
                            {item.title === "Key Quotes" ? (
                              item.content.split("\n\n").map((quote) => (
                                <div key={quote} className="rounded-2xl bg-muted/35 px-4 py-3">
                                  <div className="mb-1 flex items-center gap-2 text-xs font-ui text-muted-foreground">
                                    <Quote className="h-3.5 w-3.5" />
                                    Quote
                                  </div>
                                  <p className="font-reading text-sm italic text-foreground">{quote}</p>
                                </div>
                              ))
                            ) : (
                              <p className="whitespace-pre-line font-reading text-sm leading-relaxed text-foreground">{item.content}</p>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <p className="whitespace-pre-line font-reading text-sm leading-relaxed text-foreground">
                              {sanitizeReflectionText(item.post.admin_edited_content || item.post.content)}
                            </p>

                            {item.post.admin_answer && (
                              <div className="rounded-2xl border border-border/80 bg-muted/35 p-3">
                                <p className="mb-1 text-[10px] font-ui font-semibold uppercase tracking-wide text-muted-foreground">Admin answer</p>
                                <p className="font-reading text-sm leading-relaxed text-foreground">{item.post.admin_answer}</p>
                              </div>
                            )}

                            {item.replies.length > 0 && (
                              <div className="space-y-2">
                                {item.replies.map((reply) => {
                                  const replyAuthor =
                                    reply.user_id === user?.id
                                      ? "You"
                                      : profileMap.get(reply.user_id) ?? "Community member";
                                  return (
                                    <div key={reply.id} className="rounded-2xl border border-border/60 bg-muted/20 px-3 py-3">
                                      <p className="text-[11px] font-ui text-muted-foreground">{replyAuthor} • {getTimeAgo(reply.created_at)}</p>
                                      <p className="mt-1 font-reading text-sm leading-relaxed text-foreground">
                                        {sanitizeReflectionText(reply.admin_edited_content || reply.content)}
                                      </p>
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {user && (
                              <div className="space-y-2 border-t border-border/70 pt-3">
                                <Textarea
                                  value={replyParentId === item.id ? replyText : ""}
                                  onChange={(event) => {
                                    setReplyParentId(item.id);
                                    setReplyText(event.target.value);
                                  }}
                                  placeholder={item.post.type === "question" ? "Write an answer..." : "Write a reply..."}
                                  className="min-h-[76px] resize-none font-reading text-base"
                                  autoComplete="off"
                                  autoCorrect="off"
                                  autoCapitalize="sentences"
                                  spellCheck={false}
                                />
                                <div className="flex justify-end">
                                  <Button
                                    size="sm"
                                    onClick={() => submitMutation.mutate({ content: replyText, type: "extraction", parentId: item.id })}
                                    disabled={!replyText.trim() || submitMutation.isPending || replyParentId !== item.id}
                                  >
                                    Reply
                                  </Button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MurliReflectionFeed;
