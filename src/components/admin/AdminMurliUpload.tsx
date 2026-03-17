import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { BookOpen, Save, Upload } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import AdminTextUploadField from "@/components/admin/AdminTextUploadField";
import { formatSectionsForTextarea, parseSectionsFromTextarea, parseTraditionalMurliTxt } from "@/lib/admin-imports";

const normalizeLineList = (value?: string[] | string) => {
  if (!value) return "";
  return Array.isArray(value) ? value.join("\n") : value;
};

const AdminMurliUpload = ({
  selectedDate,
  focusSection = "murli",
}: {
  selectedDate?: string;
  focusSection?: "murli" | "quick";
}) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [murliDate, setMurliDate] = useState("");
  const [title, setTitle] = useState("Daily Murli");
  const [fullText, setFullText] = useState("");
  const [summary, setSummary] = useState("");
  const [questionPrompts, setQuestionPrompts] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [fullCardsInput, setFullCardsInput] = useState("");
  const [quickCardsInput, setQuickCardsInput] = useState("");
  const [murliSourceName, setMurliSourceName] = useState("");
  const [quickSourceName, setQuickSourceName] = useState("");
  const [fullCountPreview, setFullCountPreview] = useState(0);
  const [quickCountPreview, setQuickCountPreview] = useState(0);

  const resetForm = (nextDate = selectedDate ?? "") => {
    setMurliDate(nextDate);
    setTitle("Daily Murli");
    setFullText("");
    setSummary("");
    setQuestionPrompts("");
    setIsPublished(false);
    setFullCardsInput("");
    setQuickCardsInput("");
    setMurliSourceName("");
    setQuickSourceName("");
    setFullCountPreview(0);
    setQuickCountPreview(0);
  };

  useEffect(() => {
    if (selectedDate) setMurliDate(selectedDate);
  }, [selectedDate]);

  const { data: existingMurli } = useQuery({
    queryKey: ["admin-murli-editor", murliDate],
    enabled: Boolean(murliDate),
    queryFn: async () => {
      const { data: murli } = await supabase
        .from("murlis")
        .select("id, murli_date, title, full_text, is_published")
        .eq("murli_date", murliDate)
        .maybeSingle();

      if (!murli) return null;

      const [{ data: sections }, { data: metadata }, { data: teachings }] = await Promise.all([
        supabase.from("murli_sections").select("*").eq("murli_id", murli.id).order("section_number"),
        supabase.from("murli_metadata").select("*").eq("murli_id", murli.id).maybeSingle(),
        supabase.from("murli_teachings").select("*").eq("murli_id", murli.id).maybeSingle(),
      ]);

      return {
        ...murli,
        sections: sections ?? [],
        metadata,
        teachings,
      };
    },
  });

  useEffect(() => {
    if (existingMurli) {
      setMurliDate(existingMurli.murli_date);
      setTitle(existingMurli.title);
      setFullText(existingMurli.full_text ?? "");
      setIsPublished(existingMurli.is_published);
      setFullCardsInput(formatSectionsForTextarea(existingMurli.sections.filter((section) => !section.is_quick_read)));
      setQuickCardsInput(formatSectionsForTextarea(existingMurli.sections.filter((section) => section.is_quick_read)));
      setFullCountPreview(existingMurli.sections.filter((section) => !section.is_quick_read).length);
      setQuickCountPreview(existingMurli.sections.filter((section) => section.is_quick_read).length);
      setSummary(existingMurli.metadata?.summary ?? "");
      setQuestionPrompts(normalizeLineList(existingMurli.teachings?.question_prompts));
      return;
    }

    if (murliDate) resetForm(murliDate);
  }, [existingMurli, murliDate]);

  const handleMurliTxtFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = parseTraditionalMurliTxt(text);
      setFullText(parsed.fullText);
      setSummary(parsed.summary);
      setQuestionPrompts(parsed.prompts.join("\n"));
      setFullCardsInput(
        formatSectionsForTextarea(parsed.cards.map((card) => ({ title: card.title, text: card.text, tag: card.tag }))),
      );
      setFullCountPreview(parsed.cards.length);
      setMurliSourceName(file.name);
      toast.success("Murli .txt loaded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not read the Murli .txt file");
    }
  };

  const handleQuickTxtFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsedQuick = parseSectionsFromTextarea(text, "Quick Read Cards");
      setQuickCardsInput(text);
      setQuickCountPreview(parsedQuick.length);
      setQuickSourceName(file.name);
      toast.success("Quick Read .txt loaded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not read the Quick Read .txt file");
    }
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const existingFullSections = existingMurli?.sections.filter((section) => !section.is_quick_read) ?? [];
      const existingQuickSections = existingMurli?.sections.filter((section) => section.is_quick_read) ?? [];
      const fullSections = fullCardsInput
        ? parseSectionsFromTextarea(fullCardsInput, "Full Murli Cards")
        : existingFullSections.map((section) => ({
            section_number: section.section_number,
            title: section.title,
            concept_tag: section.concept_tag ?? "",
            section_text: section.section_text,
          }));
      const quickSections = quickCardsInput
        ? parseSectionsFromTextarea(quickCardsInput, "Quick Read Cards")
        : existingQuickSections.map((section) => ({
            section_number: section.section_number,
            title: section.title,
            concept_tag: section.concept_tag ?? "",
            section_text: section.section_text,
          }));

      if (showMurliUpload && fullSections.length === 0) throw new Error("Upload the full Murli file first.");
      if (showQuickUpload && quickSections.length === 0) throw new Error("Upload the Quick Read file first.");
      if (fullSections.length === 0 && quickSections.length === 0) {
        throw new Error("Upload Murli or Quick Read content first.");
      }

      const { data: existingMurliRow } = await supabase.from("murlis").select("id").eq("murli_date", murliDate).maybeSingle();
      let murliId = existingMurliRow?.id;

      if (murliId) {
        const { error } = await supabase
          .from("murlis")
          .update({
            title,
            full_text: fullText || null,
            is_published: isPublished,
            uploaded_by: user?.id,
          })
          .eq("id", murliId);
        if (error) throw error;

        const { error: deleteSectionsError } = await supabase.from("murli_sections").delete().eq("murli_id", murliId);
        if (deleteSectionsError) throw deleteSectionsError;
      } else {
        const { data: murli, error } = await supabase
          .from("murlis")
          .insert({
            murli_date: murliDate,
            title,
            full_text: fullText || null,
            is_published: isPublished,
            uploaded_by: user?.id,
          })
          .select("id")
          .single();
        if (error) throw error;
        murliId = murli.id;
      }

      if (!murliId) throw new Error("Could not determine Murli id.");

      const sectionPayload = [
        ...fullSections.map((section) => ({ ...section, murli_id: murliId, is_quick_read: false })),
        ...quickSections.map((section) => ({ ...section, murli_id: murliId, is_quick_read: true })),
      ];
      if (sectionPayload.length > 0) {
        const { error: sectionsError } = await supabase.from("murli_sections").insert(sectionPayload);
        if (sectionsError) throw sectionsError;
      }

      const { error: metadataError } = await supabase
        .from("murli_metadata")
        .upsert(
          {
            murli_id: murliId,
            summary: summary || null,
            keywords: [],
            themes: [],
            key_quotes: [],
            reading_time_minutes: 0,
          },
          { onConflict: "murli_id" },
        );
      if (metadataError) throw metadataError;

      const { error: teachingsError } = await supabase
        .from("murli_teachings")
        .upsert(
          {
            murli_id: murliId,
            extracted_teachings: [],
            concept_tags: [],
            question_prompts: questionPrompts
              ? questionPrompts.split("\n").map((line) => line.trim()).filter(Boolean)
              : [],
          },
          { onConflict: "murli_id" },
        );
      if (teachingsError) throw teachingsError;
    },
    onSuccess: () => {
      toast.success(existingMurli ? "Murli updated." : "Murli saved.");
      queryClient.invalidateQueries({ queryKey: ["admin-murli-editor", murliDate] });
      queryClient.invalidateQueries({ queryKey: ["admin-publishing-day", murliDate] });
      queryClient.invalidateQueries({ queryKey: ["murli-dates"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const displayDateLabel =
    selectedDate && murliDate
      ? format(new Date(`${murliDate}T00:00:00`), "EEEE, do MMMM yyyy")
      : "";
  const showMurliUpload = focusSection === "murli";
  const showQuickUpload = focusSection === "quick";
  const visibleFullCount = fullCountPreview || existingMurli?.sections.filter((section) => !section.is_quick_read).length || 0;
  const visibleQuickCount = quickCountPreview || existingMurli?.sections.filter((section) => section.is_quick_read).length || 0;
  const canSaveCurrentSection = showMurliUpload ? visibleFullCount > 0 : visibleQuickCount > 0;
  const murliTemplate = `Paste the original Murli exactly as received.

Essence:
Question:
Answer:

Om shanti.

Main Murli body...

Om shanti.
Blessing:
Slogan:
Avyakt Signal:
`;
  const quickTemplate = `Title: Quick 1
Tag: reminder
Short quick-read text here.
---
Title: Quick 2
Tag: practice
Short quick-read text here.
`;

  return (
    <div className="space-y-6">
      <Card className="admin-shell-card section-halo rounded-[30px]">
        <CardHeader>
          <CardTitle className="font-ui text-base flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-primary" />
            {showMurliUpload ? "Murli Upload" : "Quick Read Upload"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-[1.2fr,0.8fr]">
            <div className="space-y-2">
              <Label className="font-ui">Date</Label>
              <div className="rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm font-ui text-foreground">
                {displayDateLabel || "Loading date..."}
              </div>
            </div>
            <div className="space-y-2">
              <Label className="font-ui">Title</Label>
              <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Daily Murli" />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Switch checked={isPublished} onCheckedChange={setIsPublished} />
            <Label className="font-ui text-sm">Make this available to readers</Label>
          </div>
        </CardContent>
      </Card>

      {showMurliUpload && (
        <Card className="editor-panel rounded-[28px]">
          <CardHeader>
            <CardTitle className="font-ui text-base flex items-center gap-2">
              <Upload className="w-4 h-4 text-primary" />
              Full Murli File
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <AdminTextUploadField
              title="Full Murli TXT"
              description="Upload the original Murli text with lines like `Essence:`, `Question:`, `Answer:`, `Om shanti.`, `Blessing:`, and `Avyakt Signal:`."
              buttonLabel="Upload Murli TXT"
              fileName={murliSourceName}
              statusText={visibleFullCount ? `${visibleFullCount} cards ready` : "Missing"}
              templateName="murli-template.txt"
              templateText={murliTemplate}
              onFileRead={handleMurliTxtFile}
            />
          </CardContent>
        </Card>
      )}

      {showQuickUpload && (
        <Card className="editor-panel rounded-[28px]">
          <CardHeader>
            <CardTitle className="font-ui text-base flex items-center gap-2">
              <Upload className="w-4 h-4 text-primary" />
              Quick Read File
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <AdminTextUploadField
              title="Quick Read TXT"
              description="Use a simple block format: `Title:`, optional `Tag:`, then the short text. Separate cards with `---`."
              buttonLabel="Upload Quick TXT"
              fileName={quickSourceName}
              statusText={visibleQuickCount ? `${visibleQuickCount} cards ready` : "Missing"}
              templateName="quick-read-template.txt"
              templateText={quickTemplate}
              onFileRead={handleQuickTxtFile}
            />
          </CardContent>
        </Card>
      )}

      {showMurliUpload && (
        <Card className="editor-panel rounded-[28px]">
          <CardHeader>
            <CardTitle className="font-ui text-base">Optional Reflection Seed</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="font-ui">Short Summary</Label>
              <Textarea
                value={summary}
                onChange={(event) => setSummary(event.target.value)}
                className="min-h-[80px] font-reading resize-none"
                placeholder="A short seed line for the reflection feed."
              />
            </div>
            <div className="space-y-2">
              <Label className="font-ui">Reflection Prompts</Label>
              <Textarea
                value={questionPrompts}
                onChange={(event) => setQuestionPrompts(event.target.value)}
                placeholder="One prompt per line"
                className="min-h-[120px] font-reading resize-none"
              />
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-end">
        <Button
          onClick={() => saveMutation.mutate()}
          disabled={!murliDate || !title || !canSaveCurrentSection || saveMutation.isPending}
          className="font-ui rounded-2xl px-5 shadow-sm"
        >
          <Save className="w-4 h-4 mr-1.5" />
          {saveMutation.isPending
            ? "Saving..."
            : showMurliUpload
              ? existingMurli
                ? "Update Murli"
                : "Save Murli"
              : existingMurli
                ? "Update Quick Read"
                : "Save Quick Read"}
        </Button>
      </div>
    </div>
  );
};

export default AdminMurliUpload;
