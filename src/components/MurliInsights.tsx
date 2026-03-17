import { motion } from "framer-motion";
import { Sparkles, Tag, Quote, Clock, BookOpen, HelpCircle } from "lucide-react";
import type { MurliMetadata, MurliTeachings } from "@/data/mockMurli";

interface MurliInsightsProps {
  metadata: MurliMetadata | null;
  teachings: MurliTeachings | null;
}

const MurliInsights = ({ metadata, teachings }: MurliInsightsProps) => {
  if (!metadata && !teachings) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-muted/20 p-6 text-center">
        <Sparkles className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
        <p className="text-sm text-muted-foreground font-ui">No insights available for this Murli yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Summary */}
      {metadata?.summary && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-border bg-card p-4 shadow-soft"
        >
          <div className="flex items-center gap-2 mb-2">
            <BookOpen className="w-4 h-4 text-primary" />
            <h4 className="text-sm font-ui font-semibold text-foreground">Today&apos;s Understanding</h4>
          </div>
          <p className="font-reading text-sm leading-relaxed text-foreground">{metadata.summary}</p>
          {metadata.reading_time_minutes > 0 && (
            <div className="flex items-center gap-1.5 mt-3 text-xs text-muted-foreground font-ui">
              <Clock className="w-3 h-3" />
              ~{metadata.reading_time_minutes} min read
            </div>
          )}
        </motion.div>
      )}

      {/* Themes & Keywords */}
      {metadata && (metadata.themes.length > 0 || metadata.keywords.length > 0) && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-xl border border-border bg-card p-4 shadow-soft"
        >
          <div className="flex items-center gap-2 mb-3">
            <Tag className="w-4 h-4 text-primary" />
            <h4 className="text-sm font-ui font-semibold text-foreground">Themes & Keywords</h4>
          </div>
          {metadata.themes.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {metadata.themes.map((theme) => (
                <span
                  key={theme}
                  className="px-2.5 py-1 rounded-full bg-muted text-foreground text-xs font-ui font-medium"
                >
                  {theme}
                </span>
              ))}
            </div>
          )}
          {metadata.keywords.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {metadata.keywords.map((kw) => (
                <span
                  key={kw}
                  className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-[10px] font-ui"
                >
                  {kw}
                </span>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* Key Quotes */}
      {metadata && metadata.key_quotes.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-xl border border-border bg-card p-4 shadow-soft"
        >
          <div className="flex items-center gap-2 mb-3">
            <Quote className="w-4 h-4 text-primary" />
            <h4 className="text-sm font-ui font-semibold text-foreground">Key Quotes</h4>
          </div>
          <div className="space-y-3">
            {metadata.key_quotes.map((quote, i) => (
              <div
                key={i}
                className="pl-3 border-l-2 border-primary/30 font-reading text-sm leading-relaxed text-foreground italic"
              >
                "{quote}"
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Teachings */}
      {teachings && teachings.extracted_teachings.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-xl border border-border bg-card p-4 shadow-soft"
        >
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-primary" />
            <h4 className="text-sm font-ui font-semibold text-foreground">Main Points</h4>
          </div>
          <div className="space-y-2">
            {teachings.extracted_teachings.map((t, i) => (
              <div key={i} className="flex gap-2 text-sm font-reading text-foreground">
                <span className="text-primary mt-0.5 flex-shrink-0">●</span>
                <span>{t}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Question Prompts */}
      {teachings && teachings.question_prompts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-xl border border-border bg-card p-4 shadow-soft"
        >
          <div className="flex items-center gap-2 mb-3">
            <HelpCircle className="w-4 h-4 text-primary" />
            <h4 className="text-sm font-ui font-semibold text-foreground">Questions To Sit With</h4>
          </div>
          <div className="space-y-2">
            {teachings.question_prompts.map((q, i) => (
              <p key={i} className="font-reading text-sm leading-relaxed text-foreground italic">
                {q}
              </p>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default MurliInsights;
