import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Zap,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FullMurli } from "@/data/mockMurli";
import MurliPageView from "./MurliPageView";
import { useReadingProgress } from "@/hooks/useReadingProgress";
import { useAuth } from "@/hooks/useAuth";

interface MurliReaderProps {
  murli: FullMurli;
}

type ReadingMode = "full" | "quick";
type HighlightColor = "yellow" | "green" | "pink";

const MurliReader = ({ murli }: MurliReaderProps) => {
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState(0);
  const [readingMode, setReadingMode] = useState<ReadingMode>("full");
  const [highlightColor] = useState<HighlightColor>("yellow");
  const [direction, setDirection] = useState(0);

  const sections = readingMode === "full" ? murli.sections : murli.quickSections;
  const totalPages = sections.length;

  const {
    pagesRead,
    lastPage,
    markPageRead,
    updateTime,
    timeSpent,
  } = useReadingProgress(murli.murli_date, readingMode, totalPages);

  useEffect(() => {
    if (lastPage > 0 && lastPage < totalPages) {
      setCurrentPage(lastPage);
    }
  }, [lastPage, totalPages]);

  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => {
      const secs = timeSpent + Math.floor((Date.now() - start) / 1000);
      updateTime(secs);
    }, 1000);
    return () => clearInterval(interval);
  }, [timeSpent, updateTime]);

  useEffect(() => {
    markPageRead(currentPage);
  }, [currentPage, markPageRead]);

  useEffect(() => {
    setCurrentPage(0);
  }, [readingMode]);

  const goToPage = useCallback(
    (newPage: number) => {
      if (newPage >= 0 && newPage < totalPages) {
        setDirection(newPage > currentPage ? 1 : -1);
        setCurrentPage(newPage);
      }
    },
    [currentPage, totalPages]
  );

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const threshold = 50;
    if (info.offset.x < -threshold && currentPage < totalPages - 1) {
      goToPage(currentPage + 1);
    } else if (info.offset.x > threshold && currentPage > 0) {
      goToPage(currentPage - 1);
    }
  };

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goToPage(currentPage + 1);
      if (e.key === "ArrowLeft") goToPage(currentPage - 1);
    },
    [goToPage, currentPage]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const variants = {
    enter: (d: number) => ({ x: d > 0 ? 300 : -300, opacity: 0, scale: 0.95 }),
    center: { x: 0, opacity: 1, scale: 1 },
    exit: (d: number) => ({ x: d > 0 ? -300 : 300, opacity: 0, scale: 0.95 }),
  };

  const pagesReadSet = new Set(pagesRead);
  const storageKeyBase = `murli-highlights:${user?.id ?? "guest"}:${murli.murli_date}:${readingMode}`;
  const activeSection = sections[currentPage];

  if (totalPages === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center">
          <Sparkles className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground font-ui">No sections available for this reading mode.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex h-full w-full max-w-5xl flex-col px-2 pb-4 sm:px-3 md:min-h-[calc(100vh-12.5rem)] md:px-0">
      <div className="mb-3 flex justify-center">
        <div className="flex overflow-hidden rounded-2xl bg-card shadow-soft">
          <button
            onClick={() => setReadingMode("full")}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-ui font-medium transition-all duration-200 ${
              readingMode === "full"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-card text-muted-foreground hover:bg-muted"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Full
          </button>
          <button
            onClick={() => setReadingMode("quick")}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-ui font-medium transition-all duration-200 ${
              readingMode === "quick"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-card text-muted-foreground hover:bg-muted"
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            Quick
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={`${readingMode}-${currentPage}`}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.15}
            onDragEnd={handleDragEnd}
            className="h-full cursor-grab active:cursor-grabbing"
          >
            <MurliPageView
              section={sections[currentPage]}
              highlightColor={highlightColor}
              storageKeyBase={storageKeyBase}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-3 rounded-[22px] bg-card px-3 py-3 shadow-soft">
        <div className="mb-2.5 flex items-center gap-1">
          {sections.map((section, i) => (
            <button
              key={section.id}
              onClick={() => goToPage(i)}
              className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted-foreground/10 transition-all duration-300"
            >
              <motion.div
                className={`h-full rounded-full ${
                  i === currentPage
                    ? "bg-primary"
                    : pagesReadSet.has(i)
                    ? "bg-primary/50"
                    : "bg-transparent"
                }`}
                initial={false}
                animate={{ width: i <= currentPage || pagesReadSet.has(i) ? "100%" : "0%" }}
                transition={{ duration: 0.3 }}
              />
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 0}
            className="rounded-xl px-3"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Previous
          </Button>

          <div className="text-center min-w-0">
            <p className="text-xs font-ui text-muted-foreground">
              {currentPage + 1}/{totalPages}
            </p>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages - 1}
            className="rounded-xl px-3"
          >
            Next
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default MurliReader;
