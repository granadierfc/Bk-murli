import { useEffect, useMemo, useState } from "react";
import { MurliSection } from "@/data/mockMurli";
import { Highlighter } from "lucide-react";

interface MurliPageViewProps {
  section: MurliSection;
  highlightColor: "yellow" | "green" | "pink";
  storageKeyBase: string;
  onHighlightCountChange?: (count: number) => void;
}

const MurliPageView = ({
  section,
  highlightColor,
  storageKeyBase,
  onHighlightCountChange,
}: MurliPageViewProps) => {
  const paragraphs = useMemo(
    () => section.section_text.split("\n\n").filter(Boolean),
    [section.section_text]
  );
  const storageKey = `${storageKeyBase}:${section.id}`;
  const [highlightedParagraphs, setHighlightedParagraphs] = useState<number[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      setHighlightedParagraphs(Array.isArray(parsed) ? parsed : []);
    } catch {
      setHighlightedParagraphs([]);
    }
  }, [storageKey]);

  useEffect(() => {
    onHighlightCountChange?.(highlightedParagraphs.length);
  }, [highlightedParagraphs.length, onHighlightCountChange]);

  const toggleParagraph = (index: number) => {
    const next = highlightedParagraphs.includes(index)
      ? highlightedParagraphs.filter((item) => item !== index)
      : [...highlightedParagraphs, index];

    setHighlightedParagraphs(next);
    window.localStorage.setItem(storageKey, JSON.stringify(next));
  };

  const highlightClass =
    highlightColor === "yellow"
      ? "bg-[hsl(var(--highlight-yellow))]"
      : highlightColor === "green"
      ? "bg-[hsl(var(--highlight-green))]"
      : "bg-[hsl(var(--highlight-pink))]";

  const paragraphBaseClass =
    "w-full rounded-xl border px-2.5 py-2 text-left transition-all duration-200 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30";

  return (
    <div className="h-full overflow-y-auto px-2 py-2 sm:px-3 sm:py-3 md:overflow-hidden">
      <div className="mx-auto h-full max-w-[72rem]">
        <div className="h-full rounded-[18px] bg-card px-2 py-2.5 sm:px-3 sm:py-3 md:px-4 md:py-4">
          <div className="mb-2 flex flex-wrap items-center justify-end gap-3">
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-[10px] font-ui text-muted-foreground">
              <Highlighter className="w-3.5 h-3.5 text-primary" />
              Tap any paragraph to mark it
            </span>
          </div>

          <div className="space-y-1.5 md:space-y-1">
            {paragraphs.map((p, i) => {
              const trimmed = p.trim();
              const isHighlighted = highlightedParagraphs.includes(i);
              const baseToneClass =
                i % 3 === 0
                  ? "reader-block-a"
                  : i % 3 === 1
                    ? "reader-block-b"
                    : "reader-block-c";
              const containerClass = `${paragraphBaseClass} ${isHighlighted ? `${highlightClass} shadow-soft` : baseToneClass}`;

              if (trimmed.startsWith("•")) {
                return (
                  <button key={i} onClick={() => toggleParagraph(i)} className={containerClass}>
                    <div className="flex gap-2 font-reading text-[1.14rem] leading-[1.72] md:text-[1.28rem] md:leading-[1.78] text-foreground">
                      <span className="text-primary mt-0.5 flex-shrink-0">●</span>
                      <span>{trimmed.replace(/^•\s*/, "")}</span>
                    </div>
                  </button>
                );
              }

              if (trimmed.startsWith("Question:") || trimmed.startsWith("Answer:")) {
                const [label, ...rest] = trimmed.split(":");
                return (
                  <button key={i} onClick={() => toggleParagraph(i)} className={containerClass}>
                    <div className="font-reading text-[1.14rem] leading-[1.72] md:text-[1.28rem] md:leading-[1.78] text-foreground">
                      <span className="font-semibold text-primary">{label}:</span>
                      {rest.join(":")}
                    </div>
                  </button>
                );
              }

              if (
                trimmed.startsWith("Song:") ||
                trimmed.startsWith("Blessing:") ||
                trimmed.startsWith("Slogan:")
              ) {
                const [label, ...rest] = trimmed.split(":");
                return (
                  <button key={i} onClick={() => toggleParagraph(i)} className={containerClass}>
                    <div className="font-reading text-[1.14rem] leading-[1.72] md:text-[1.28rem] md:leading-[1.78] text-foreground italic">
                      <span className="font-semibold not-italic text-accent">{label}:</span>
                      {rest.join(":")}
                    </div>
                  </button>
                );
              }

              return (
                <button key={i} onClick={() => toggleParagraph(i)} className={containerClass}>
                  <p className="font-reading text-[1.15rem] leading-[1.74] md:text-[1.3rem] md:leading-[1.8] text-foreground selection:bg-primary/20">
                    {trimmed}
                  </p>
                </button>
              );
            })}
          </div>

          {section.is_quick_read && (
            <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground font-ui">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                Quick Read
              </span>
              Compressed version for quick revision
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MurliPageView;
