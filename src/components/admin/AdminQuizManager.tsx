import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Upload, X } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import AdminTextUploadField from "@/components/admin/AdminTextUploadField";
import { parseQuizTxt, type ImportedQuizQuestion, type ImportedQuizOption } from "@/lib/admin-imports";

const AdminQuizManager = ({
  selectedDate,
  lockedMurliId,
}: {
  selectedDate?: string;
  lockedMurliId?: string | null;
}) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [selectedMurliId, setSelectedMurliId] = useState("");
  const [questions, setQuestions] = useState<ImportedQuizQuestion[]>([]);
  const [quizSourceName, setQuizSourceName] = useState("");

  useEffect(() => {
    if (selectedDate !== undefined) {
      setSelectedMurliId(lockedMurliId ?? "");
    } else if (lockedMurliId) {
      setSelectedMurliId(lockedMurliId);
    }
  }, [lockedMurliId, selectedDate]);

  const { data: murlis } = useQuery({
    queryKey: ["admin-murlis-list"],
    queryFn: async () => {
      const { data } = await supabase.from("murlis").select("id, murli_date, title").order("murli_date", { ascending: false }).limit(30);
      return data || [];
    },
  });

  const { data: pendingQuizzes } = useQuery({
    queryKey: ["admin-pending-quizzes"],
    queryFn: async () => {
      const { data: quizzes } = await supabase
        .from("quizzes")
        .select("id, murli_id, source, status, created_at")
        .eq("source", "user")
        .eq("status", "pending")
        .order("created_at", { ascending: false });

      if (!quizzes || quizzes.length === 0) return [];

      const { data: questionsData } = await supabase.from("quiz_questions").select("*").in("quiz_id", quizzes.map((quiz) => quiz.id));
      return quizzes.map((quiz) => ({
        ...quiz,
        questions: (questionsData || []).filter((question) => question.quiz_id === quiz.id),
      }));
    },
  });

  const { data: existingQuiz } = useQuery({
    queryKey: ["admin-existing-quiz", selectedMurliId],
    enabled: Boolean(selectedMurliId),
    queryFn: async () => {
      const { data: quizRows, error: quizError } = await supabase
        .from("quizzes")
        .select("id, murli_id, is_published, status")
        .eq("murli_id", selectedMurliId)
        .eq("source", "admin")
        .order("created_at", { ascending: false })
        .limit(1);
      if (quizError) throw quizError;
      const quiz = quizRows?.[0];
      if (!quiz) return null;

      const { data: questionRows, error: questionError } = await supabase
        .from("quiz_questions")
        .select("*")
        .eq("quiz_id", quiz.id)
        .order("sort_order");
      if (questionError) throw questionError;

      return {
        ...quiz,
        questions: questionRows ?? [],
      };
    },
  });

  useEffect(() => {
    if (existingQuiz) {
      setQuestions(
        existingQuiz.questions.map((question) => ({
          question_text: question.question_text,
          question_type: question.question_type as "mcq" | "true_false",
          options: question.options as ImportedQuizOption[],
          explanation: question.explanation ?? "",
        })),
      );
      return;
    }

    setQuestions([]);
  }, [existingQuiz, selectedMurliId]);

  const createQuizMutation = useMutation({
    mutationFn: async () => {
      if (!user || !selectedMurliId || questions.length === 0) {
        throw new Error("Save the Murli for this date first, then upload the quiz.");
      }

      let quizId = existingQuiz?.id;

      if (quizId) {
        const { error: updateQuizError } = await supabase
          .from("quizzes")
          .update({ is_published: true, status: "approved" })
          .eq("id", quizId);
        if (updateQuizError) throw updateQuizError;

        const { error: deleteQuestionsError } = await supabase.from("quiz_questions").delete().eq("quiz_id", quizId);
        if (deleteQuestionsError) throw deleteQuestionsError;
      } else {
        const { data: quiz, error: quizError } = await supabase
          .from("quizzes")
          .insert({
            murli_id: selectedMurliId,
            created_by: user.id,
            source: "admin",
            status: "approved",
            is_published: true,
          })
          .select("id")
          .single();
        if (quizError) throw quizError;
        quizId = quiz.id;
      }

      if (!quizId) throw new Error("Could not determine quiz id.");

      const { error } = await supabase.from("quiz_questions").insert(
        questions.map((question, index) => ({
          quiz_id: quizId,
          question_text: question.question_text,
          question_type: question.question_type,
          options: question.options as never,
          explanation: question.explanation || null,
          sort_order: index,
        })),
      );
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(existingQuiz ? "Quiz updated." : "Quiz published.");
      queryClient.invalidateQueries({ queryKey: ["quiz"] });
      queryClient.invalidateQueries({ queryKey: ["admin-existing-quiz", selectedMurliId] });
      if (selectedDate) queryClient.invalidateQueries({ queryKey: ["admin-publishing-day", selectedDate] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const moderateMutation = useMutation({
    mutationFn: async ({ quizId, action }: { quizId: string; action: "approved" | "rejected" }) => {
      await supabase.from("quizzes").update({ status: action, is_published: action === "approved" }).eq("id", quizId);
    },
    onSuccess: () => {
      toast.success("Quiz moderated.");
      queryClient.invalidateQueries({ queryKey: ["admin-pending-quizzes"] });
    },
  });

  const handleQuizTxtFile = async (file: File) => {
    try {
      const text = await file.text();
      setQuestions(parseQuizTxt(text));
      setQuizSourceName(file.name);
      toast.success("Quiz .txt loaded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not read the quiz .txt file");
    }
  };

  const quizTemplate = `Question: What is the main point?
Type: mcq
* Correct option
- Another option
- Third option
Explanation: Optional line
---
Question: God is the Ocean of Peace.
Type: true_false
* True
- False
`;

  return (
    <div className="space-y-6">
      <Card className="admin-shell-card rounded-[28px]">
        <CardHeader>
          <CardTitle className="font-ui text-base">Quiz File</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {selectedDate !== undefined ? (
            <div className="rounded-2xl border border-border/70 bg-background/85 px-4 py-3">
              <p className="text-xs font-ui text-muted-foreground">
                {selectedMurliId
                  ? `Quiz is linked to the Murli for ${selectedDate}.`
                  : `Save the Murli for ${selectedDate} first, then quiz upload will unlock.`}
              </p>
            </div>
          ) : (
            <Select value={selectedMurliId} onValueChange={setSelectedMurliId}>
              <SelectTrigger className="font-ui">
                <SelectValue placeholder="Select a Murli..." />
              </SelectTrigger>
              <SelectContent>
                {murlis?.map((murli) => (
                  <SelectItem key={murli.id} value={murli.id} className="font-ui text-sm">
                    {murli.murli_date} - {murli.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <AdminTextUploadField
            title="Quiz TXT"
            description="Use `Question:`, `Type: mcq` or `true_false`, then options with `*` for the correct answer and `-` for the rest. Separate questions with `---`."
            buttonLabel="Upload Quiz TXT"
            fileName={quizSourceName}
            statusText={questions.length > 0 ? `${questions.length} questions ready` : selectedMurliId ? "No file loaded yet" : "Locked until Murli exists"}
            templateName="quiz-template.txt"
            templateText={quizTemplate}
            disabled={!selectedMurliId}
            onFileRead={handleQuizTxtFile}
          />
        </CardContent>
      </Card>

      {questions.length > 0 && (
        <Card className="admin-shell-card rounded-[26px]">
          <CardHeader>
            <CardTitle className="font-ui text-base">Quiz Preview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {questions.map((question, index) => (
              <div key={index} className="rounded-xl border border-border bg-muted/30 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-ui text-muted-foreground">Question {index + 1}</p>
                  <Badge variant="outline" className="font-ui text-[10px] uppercase">
                    {question.question_type === "true_false" ? "True / False" : "MCQ"}
                  </Badge>
                </div>
                <p className="text-sm font-ui text-foreground">{question.question_text}</p>
                <div className="space-y-1.5">
                  {question.options.map((option, optionIndex) => (
                    <div key={optionIndex} className={`rounded-lg px-3 py-2 text-sm font-ui ${option.is_correct ? "bg-primary/10 text-primary" : "bg-background text-muted-foreground"}`}>
                      {option.text}
                    </div>
                  ))}
                </div>
                {question.explanation && <p className="text-xs font-reading text-muted-foreground">{question.explanation}</p>}
              </div>
            ))}

            <Button
              size="sm"
              className="font-ui rounded-xl"
              disabled={!selectedMurliId || questions.length === 0 || createQuizMutation.isPending}
              onClick={() => createQuizMutation.mutate()}
            >
              {existingQuiz ? "Update Quiz" : "Publish Quiz"}
            </Button>
          </CardContent>
        </Card>
      )}

      {pendingQuizzes && pendingQuizzes.length > 0 && (
        <Card className="admin-shell-card rounded-[26px]">
          <CardHeader>
            <CardTitle className="font-ui text-base">User-Contributed Questions ({pendingQuizzes.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingQuizzes.map((quiz) => (
              <div key={quiz.id} className="p-3 rounded-xl border border-border bg-card space-y-2">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="font-ui text-xs">Pending</Badge>
                  <div className="flex gap-1.5">
                    <Button size="sm" variant="ghost" className="h-7 px-2 text-primary" onClick={() => moderateMutation.mutate({ quizId: quiz.id, action: "approved" })}>
                      <Check className="w-3.5 h-3.5" />
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 px-2 text-destructive" onClick={() => moderateMutation.mutate({ quizId: quiz.id, action: "rejected" })}>
                      <X className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
                {quiz.questions.map((question: any) => (
                  <div key={question.id}>
                    <p className="text-sm font-ui text-foreground">{question.question_text}</p>
                  </div>
                ))}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminQuizManager;
