import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, Trophy, Brain, ChevronRight, RotateCcw, PlusCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

interface QuizOption {
  text: string;
  is_correct: boolean;
}

interface QuizQuestion {
  id: string;
  question_text: string;
  question_type: "mcq" | "true_false";
  options: QuizOption[];
  explanation: string | null;
  sort_order: number;
}

interface MurliQuizProps {
  murliId: string;
  murliDate?: string;
}

const MurliQuiz = ({ murliId, murliDate }: MurliQuizProps) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isLocalMurli = murliId.startsWith("local-");
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [answers, setAnswers] = useState<{ questionId: string; selected: number; correct: boolean }[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [showContribute, setShowContribute] = useState(false);

  // Contribute form state
  const [contribQuestion, setContribQuestion] = useState("");
  const [contribType, setContribType] = useState<"mcq" | "true_false">("mcq");
  const [contribOptions, setContribOptions] = useState([
    { text: "", is_correct: true },
    { text: "", is_correct: false },
    { text: "", is_correct: false },
    { text: "", is_correct: false },
  ]);

  const { data: quiz, isLoading, error } = useQuery({
    queryKey: ["quiz", murliId],
    queryFn: async () => {
      if (isLocalMurli) return null;

      const { data: quizData, error: qErr } = await supabase
        .from("quizzes")
        .select("id")
        .eq("murli_id", murliId)
        .eq("is_published", true)
        .eq("status", "approved")
        .maybeSingle();
      if (qErr) throw qErr;
      if (!quizData) return null;

      const { data: questions, error: questErr } = await supabase
        .from("quiz_questions")
        .select("*")
        .eq("quiz_id", quizData.id)
        .order("sort_order");
      if (questErr) throw questErr;

      return {
        id: quizData.id,
        questions: (questions || []).map((q) => ({
          ...q,
          question_type: q.question_type as "mcq" | "true_false",
          options: (q.options as unknown as QuizOption[]) || [],
        })),
      };
    },
    retry: false,
  });

  const { data: pastAttempt } = useQuery({
    queryKey: ["quiz-attempt", quiz?.id, user?.id],
    queryFn: async () => {
      if (!user || !quiz) return null;
      const { data } = await supabase
        .from("quiz_attempts")
        .select("*")
        .eq("quiz_id", quiz.id)
        .eq("user_id", user.id)
        .order("completed_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      return data;
    },
    enabled: !!user && !!quiz?.id,
  });

  const submitAttempt = useMutation({
    mutationFn: async (result: { score: number; total: number; answers: unknown }) => {
      if (!user || !quiz) return;
      await supabase.from("quiz_attempts").insert({
        quiz_id: quiz.id,
        user_id: user.id,
        score: result.score,
        total_questions: result.total,
        answers: result.answers as any,
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["quiz-attempt"] }),
  });

  const contributeMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Sign in required");

      // Create a user quiz (pending approval)
      const { data: newQuiz, error: quizErr } = await supabase
        .from("quizzes")
        .insert({
          murli_id: murliId,
          created_by: user.id,
          source: "user",
          status: "pending",
          is_published: false,
        })
        .select("id")
        .single();
      if (quizErr) throw quizErr;

      const opts = contribType === "true_false"
        ? [{ text: "True", is_correct: contribOptions[0].is_correct }, { text: "False", is_correct: !contribOptions[0].is_correct }]
        : contribOptions.filter((o) => o.text.trim());

      await supabase.from("quiz_questions").insert({
        quiz_id: newQuiz.id,
        question_text: contribQuestion,
        question_type: contribType,
        options: opts as any,
        sort_order: 0,
      });
    },
    onSuccess: () => {
      toast.success("Question submitted for admin review!");
      setShowContribute(false);
      setContribQuestion("");
      setContribOptions([
        { text: "", is_correct: true },
        { text: "", is_correct: false },
        { text: "", is_correct: false },
        { text: "", is_correct: false },
      ]);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleSelect = (idx: number) => {
    if (answered) return;
    setSelectedOption(idx);
  };

  const handleConfirm = () => {
    if (selectedOption === null || !quiz) return;
    const q = quiz.questions[currentQ];
    const isCorrect = q.options[selectedOption]?.is_correct ?? false;
    const newAnswers = [...answers, { questionId: q.id, selected: selectedOption, correct: isCorrect }];
    setAnswers(newAnswers);
    setAnswered(true);
  };

  const handleNext = () => {
    if (!quiz) return;
    if (currentQ + 1 >= quiz.questions.length) {
      const score = answers.filter((a) => a.correct).length;
      submitAttempt.mutate({ score, total: quiz.questions.length, answers });
      setShowResults(true);
    } else {
      setCurrentQ(currentQ + 1);
      setSelectedOption(null);
      setAnswered(false);
    }
  };

  const handleRetry = () => {
    setCurrentQ(0);
    setSelectedOption(null);
    setAnswered(false);
    setAnswers([]);
    setShowResults(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8 px-4">
        <Brain className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
        <p className="text-sm text-muted-foreground font-ui mb-2">Could not load the quiz right now.</p>
        <p className="text-xs text-muted-foreground font-ui">This Murli may not have a published quiz yet.</p>
      </div>
    );
  }

  if (!quiz || quiz.questions.length === 0) {
    return (
      <div className="text-center py-8 px-4">
        <Brain className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
        <p className="text-sm text-muted-foreground font-ui mb-2">
          {isLocalMurli ? "Quiz will appear after this Murli is uploaded to the database." : "No quiz available for this Murli yet."}
        </p>
        {isLocalMurli && murliDate ? (
          <p className="text-xs text-muted-foreground font-ui mb-4">Current reading date: {murliDate}</p>
        ) : (
          <div className="mb-4" />
        )}
        {user && !isLocalMurli && (
          <Button variant="outline" size="sm" className="rounded-xl font-ui" onClick={() => setShowContribute(true)}>
            <PlusCircle className="w-4 h-4 mr-1.5" />
            Contribute a Question
          </Button>
        )}
        {showContribute && (
          <ContributeForm
            contribQuestion={contribQuestion}
            setContribQuestion={setContribQuestion}
            contribType={contribType}
            setContribType={setContribType}
            contribOptions={contribOptions}
            setContribOptions={setContribOptions}
            onSubmit={() => contributeMutation.mutate()}
            onCancel={() => setShowContribute(false)}
            isPending={contributeMutation.isPending}
          />
        )}
      </div>
    );
  }

  if (showResults) {
    const score = answers.filter((a) => a.correct).length;
    const total = quiz.questions.length;
    const pct = Math.round((score / total) * 100);

    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-8 px-4">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <Trophy className={`w-10 h-10 ${pct >= 70 ? "text-primary" : "text-muted-foreground"}`} />
        </div>
        <h3 className="text-xl font-ui font-semibold text-foreground mb-1">
          {pct >= 70 ? "Excellent!" : pct >= 40 ? "Good effort!" : "Keep learning!"}
        </h3>
        <p className="text-3xl font-ui font-bold text-primary mb-1">{score}/{total}</p>
        <p className="text-sm text-muted-foreground font-ui mb-6">{pct}% correct</p>
        <div className="flex items-center justify-center gap-3">
          <Button variant="outline" size="sm" className="rounded-xl font-ui" onClick={handleRetry}>
            <RotateCcw className="w-4 h-4 mr-1.5" />
            Retry
          </Button>
          {user && (
            <Button variant="outline" size="sm" className="rounded-xl font-ui" onClick={() => setShowContribute(true)}>
              <PlusCircle className="w-4 h-4 mr-1.5" />
              Contribute a Question
            </Button>
          )}
        </div>
        {showContribute && (
          <ContributeForm
            contribQuestion={contribQuestion}
            setContribQuestion={setContribQuestion}
            contribType={contribType}
            setContribType={setContribType}
            contribOptions={contribOptions}
            setContribOptions={setContribOptions}
            onSubmit={() => contributeMutation.mutate()}
            onCancel={() => setShowContribute(false)}
            isPending={contributeMutation.isPending}
          />
        )}
      </motion.div>
    );
  }

  const q = quiz.questions[currentQ];

  return (
    <div className="py-4 px-4">
      {/* Progress */}
      <div className="flex items-center gap-1.5 mb-4">
        {quiz.questions.map((_, i) => (
          <div
            key={i}
            className={`flex-1 h-1.5 rounded-full transition-all duration-300 ${
              i < currentQ
                ? answers[i]?.correct
                  ? "bg-primary"
                  : "bg-destructive/60"
                : i === currentQ
                ? "bg-primary/40"
                : "bg-muted"
            }`}
          />
        ))}
      </div>

      <p className="text-xs text-muted-foreground font-ui mb-2">
        Question {currentQ + 1} of {quiz.questions.length} · {q.question_type === "true_false" ? "True / False" : "Multiple Choice"}
      </p>

      <AnimatePresence mode="wait">
        <motion.div key={currentQ} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
          <h3 className="text-base font-reading font-medium text-foreground mb-4 leading-relaxed">{q.question_text}</h3>

          <div className="space-y-2">
            {q.options.map((opt, i) => {
              const isSelected = selectedOption === i;
              const isCorrect = opt.is_correct;
              let styles = "border-border bg-card hover:bg-muted";
              if (answered) {
                if (isCorrect) styles = "border-primary bg-primary/10";
                else if (isSelected && !isCorrect) styles = "border-destructive bg-destructive/10";
              } else if (isSelected) {
                styles = "border-primary bg-primary/5 ring-1 ring-primary/20";
              }

              return (
                <button
                  key={i}
                  onClick={() => handleSelect(i)}
                  className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all duration-200 font-ui text-sm ${styles}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-foreground">{opt.text}</span>
                    {answered && isCorrect && <CheckCircle className="w-4 h-4 text-primary shrink-0" />}
                    {answered && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-destructive shrink-0" />}
                  </div>
                </button>
              );
            })}
          </div>

          {answered && q.explanation && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-3 p-3 rounded-xl bg-muted border border-border">
              <p className="text-xs text-muted-foreground font-ui">{q.explanation}</p>
            </motion.div>
          )}

          <div className="mt-4 flex justify-end">
            {!answered ? (
              <Button size="sm" className="rounded-xl font-ui" disabled={selectedOption === null} onClick={handleConfirm}>
                Confirm
              </Button>
            ) : (
              <Button size="sm" className="rounded-xl font-ui" onClick={handleNext}>
                {currentQ + 1 >= quiz.questions.length ? "See Results" : "Next"}
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {pastAttempt && !showResults && (
        <p className="text-xs text-muted-foreground font-ui mt-4 text-center">
          Previous best: {pastAttempt.score}/{pastAttempt.total_questions}
        </p>
      )}
    </div>
  );
};

// Contribute form sub-component
function ContributeForm({
  contribQuestion, setContribQuestion, contribType, setContribType,
  contribOptions, setContribOptions, onSubmit, onCancel, isPending,
}: {
  contribQuestion: string;
  setContribQuestion: (v: string) => void;
  contribType: "mcq" | "true_false";
  setContribType: (v: "mcq" | "true_false") => void;
  contribOptions: { text: string; is_correct: boolean }[];
  setContribOptions: (v: { text: string; is_correct: boolean }[]) => void;
  onSubmit: () => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-4 rounded-xl border border-border bg-card text-left">
      <h4 className="text-sm font-ui font-semibold text-foreground mb-3">Suggest a Question</h4>

      <div className="flex gap-2 mb-3">
        <button
          onClick={() => setContribType("mcq")}
          className={`px-3 py-1.5 rounded-lg text-xs font-ui font-medium transition-all ${
            contribType === "mcq" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
          }`}
        >
          Multiple Choice
        </button>
        <button
          onClick={() => setContribType("true_false")}
          className={`px-3 py-1.5 rounded-lg text-xs font-ui font-medium transition-all ${
            contribType === "true_false" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
          }`}
        >
          True / False
        </button>
      </div>

      <textarea
        value={contribQuestion}
        onChange={(e) => setContribQuestion(e.target.value)}
        placeholder="Type your question..."
        className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-ui text-foreground placeholder:text-muted-foreground mb-3 min-h-[60px] resize-none focus:outline-none focus:ring-1 focus:ring-primary/30"
      />

      {contribType === "mcq" ? (
        <div className="space-y-2 mb-3">
          {contribOptions.map((opt, i) => (
            <div key={i} className="flex items-center gap-2">
              <button
                onClick={() => setContribOptions(contribOptions.map((o, j) => ({ ...o, is_correct: j === i })))}
                className={`w-5 h-5 rounded-full border-2 shrink-0 transition-all ${
                  opt.is_correct ? "border-primary bg-primary" : "border-border"
                }`}
              />
              <input
                value={opt.text}
                onChange={(e) => {
                  const updated = [...contribOptions];
                  updated[i].text = e.target.value;
                  setContribOptions(updated);
                }}
                placeholder={`Option ${i + 1}`}
                className="flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-sm font-ui text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/30"
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex gap-2 mb-3">
          <button
            onClick={() => setContribOptions([{ text: "True", is_correct: true }, ...contribOptions.slice(1)])}
            className={`px-4 py-2 rounded-lg text-sm font-ui ${
              contribOptions[0]?.is_correct ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}
          >
            Answer: True
          </button>
          <button
            onClick={() => setContribOptions([{ text: "True", is_correct: false }, ...contribOptions.slice(1)])}
            className={`px-4 py-2 rounded-lg text-sm font-ui ${
              !contribOptions[0]?.is_correct ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}
          >
            Answer: False
          </button>
        </div>
      )}

      <div className="flex gap-2 justify-end">
        <Button variant="ghost" size="sm" className="rounded-xl font-ui" onClick={onCancel}>Cancel</Button>
        <Button size="sm" className="rounded-xl font-ui" disabled={!contribQuestion.trim() || isPending} onClick={onSubmit}>
          {isPending ? "Submitting..." : "Submit for Review"}
        </Button>
      </div>
    </motion.div>
  );
}

export default MurliQuiz;
