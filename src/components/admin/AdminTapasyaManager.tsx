import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FileText, Flame, PenLine, Save, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/hooks/useAuth";
import { useAdminTapasyaSeriesList } from "@/hooks/useTapasya";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import AdminTextUploadField from "@/components/admin/AdminTextUploadField";

interface TapasyaDayImport {
  day_number?: number;
  day?: number;
  title?: string;
  reading_content?: string;
  text?: string;
  practice_task?: string;
  practice?: string;
  media_url?: string;
  media?: string;
  discussion_points?: string[] | string;
  discussion?: string[] | string;
}

const normalizeLines = (value?: string[] | string) => {
  if (!value) return "";
  return Array.isArray(value) ? value.join("\n") : value;
};

const formatDaysForTextarea = (days: TapasyaDayImport[]) =>
  days
    .map((day, index) =>
      [
        `Day: ${day.day_number ?? day.day ?? index + 1}`,
        `Title: ${day.title ?? ""}`,
        day.practice_task || day.practice ? `Practice: ${day.practice_task ?? day.practice}` : "",
        day.media_url || day.media ? `Media: ${day.media_url ?? day.media}` : "",
        normalizeLines(day.discussion_points ?? day.discussion)
          ? `Discussion:\n${normalizeLines(day.discussion_points ?? day.discussion)}`
          : "",
        day.reading_content ?? day.text ?? "",
      ]
        .filter(Boolean)
        .join("\n"),
    )
    .join("\n---\n");

const parseDaysFromTextarea = (text: string) => {
  const blocks = text
    .split(/\n\s*---+\s*\n/g)
    .map((block) => block.trim())
    .filter(Boolean);

  if (blocks.length === 0) {
    throw new Error("Days log is empty.");
  }

  return blocks.map((block, index) => {
    const lines = block.split("\n");
    let dayNumber = index + 1;
    let title = "";
    let practiceTask = "";
    let mediaUrl = "";
    const discussionPoints: string[] = [];
    const readingLines: string[] = [];
    let inDiscussion = false;

    lines.forEach((rawLine) => {
      const line = rawLine.trim();
      if (!line) {
        if (!inDiscussion) readingLines.push("");
        return;
      }

      if (/^day:/i.test(line)) {
        dayNumber = Number(line.replace(/^day:\s*/i, "").trim()) || index + 1;
        inDiscussion = false;
        return;
      }

      if (/^title:/i.test(line)) {
        title = line.replace(/^title:\s*/i, "").trim();
        inDiscussion = false;
        return;
      }

      if (/^practice:/i.test(line)) {
        practiceTask = line.replace(/^practice:\s*/i, "").trim();
        inDiscussion = false;
        return;
      }

      if (/^media:/i.test(line)) {
        mediaUrl = line.replace(/^media:\s*/i, "").trim();
        inDiscussion = false;
        return;
      }

      if (/^discussion:/i.test(line)) {
        const rest = line.replace(/^discussion:\s*/i, "").trim();
        if (rest) discussionPoints.push(rest);
        inDiscussion = true;
        return;
      }

      if (inDiscussion) {
        discussionPoints.push(line.replace(/^[-*]\s*/, ""));
      } else {
        readingLines.push(rawLine);
      }
    });

    if (!title) {
      throw new Error(`Day ${index + 1} is missing a title.`);
    }

    return {
      day_number: dayNumber,
      title,
      reading_content: readingLines.join("\n").trim() || null,
      practice_task: practiceTask || null,
      media_url: mediaUrl || null,
      discussion_points: discussionPoints,
    };
  });
};

const AdminTapasyaManager = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: seriesList = [], isLoading } = useAdminTapasyaSeriesList();

  const [editingSeriesId, setEditingSeriesId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");
  const [durationDays, setDurationDays] = useState(21);
  const [isPublished, setIsPublished] = useState(false);
  const [daysInput, setDaysInput] = useState("");
  const [daysSourceName, setDaysSourceName] = useState("");
  const [dayCountPreview, setDayCountPreview] = useState(0);

  const resetForm = () => {
    setEditingSeriesId(null);
    setTitle("");
    setTopic("");
    setDescription("");
    setDurationDays(21);
    setIsPublished(false);
    setDaysInput("");
    setDaysSourceName("");
    setDayCountPreview(0);
  };

  useEffect(() => {
    if (!daysInput.trim()) {
      setDayCountPreview(0);
      return;
    }

    try {
      setDayCountPreview(parseDaysFromTextarea(daysInput).length);
    } catch {
      setDayCountPreview(0);
    }
  }, [daysInput]);

  const handleDaysTxtFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsedDays = parseDaysFromTextarea(text);
      setDaysInput(text);
      setDayCountPreview(parsedDays.length);
      setDaysSourceName(file.name);
      toast.success("Tapasya days file loaded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not read the Tapasya .txt file");
    }
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Not logged in");

      const parsedDays = parseDaysFromTextarea(daysInput);
      let seriesId = editingSeriesId;

      if (editingSeriesId) {
        const { error } = await supabase
          .from("tapasya_series")
          .update({
            title,
            topic,
            description,
            duration_days: durationDays,
            is_published: isPublished,
          } as never)
          .eq("id", editingSeriesId);
        if (error) throw error;

        const { error: deleteDaysError } = await supabase.from("tapasya_days").delete().eq("series_id", editingSeriesId);
        if (deleteDaysError) throw deleteDaysError;
      } else {
        const { data, error } = await supabase
          .from("tapasya_series")
          .insert({
            title,
            topic,
            description,
            duration_days: durationDays,
            created_by: user.id,
            is_published: isPublished,
          } as never)
          .select("id")
          .single();
        if (error) throw error;
        seriesId = data.id;
      }

      if (!seriesId) throw new Error("Could not determine series id.");

      const { error: daysError } = await supabase.from("tapasya_days").insert(
        parsedDays.map((day) => ({
          ...day,
          series_id: seriesId,
        })) as never,
      );
      if (daysError) throw daysError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-tapasya-series"] });
      queryClient.invalidateQueries({ queryKey: ["tapasya-series"] });
      toast.success(editingSeriesId ? "Tapasya updated." : "Tapasya saved.");
      resetForm();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const deleteSeries = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("tapasya_series").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-tapasya-series"] });
      toast.success("Series deleted.");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const togglePublish = useMutation({
    mutationFn: async ({ id, published }: { id: string; published: boolean }) => {
      const { error } = await supabase.from("tapasya_series").update({ is_published: published } as never).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-tapasya-series"] });
      queryClient.invalidateQueries({ queryKey: ["tapasya-series"] });
      toast.success("Publish status updated.");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const loadSeriesForEdit = async (seriesId: string) => {
    const [seriesRes, daysRes] = await Promise.all([
      supabase.from("tapasya_series").select("*").eq("id", seriesId).single(),
      supabase.from("tapasya_days").select("*").eq("series_id", seriesId).order("day_number"),
    ]);

    if (seriesRes.error) throw seriesRes.error;
    if (daysRes.error) throw daysRes.error;

    const series = seriesRes.data;
    const days = daysRes.data ?? [];

    setEditingSeriesId(series.id);
    setTitle(series.title);
    setTopic(series.topic);
    setDescription(series.description ?? "");
    setDurationDays(series.duration_days);
    setIsPublished(series.is_published);
    setDaysInput(formatDaysForTextarea(days));
    setDaysSourceName("");
    setDayCountPreview(days.length);
    toast.success("Series loaded into the editor.");
  };

  return (
    <div className="space-y-6">
      <Card className="admin-shell-card section-halo rounded-[30px]">
        <CardHeader>
          <CardTitle className="font-ui text-base flex items-center gap-2">
            <Flame className="w-4 h-4 text-primary" />
            Tapasya Series
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-[1.2fr,0.8fr]">
          <div className="space-y-2">
            <Label className="font-ui">Title</Label>
            <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="21-Day Silence Journey" />
          </div>
          <div className="space-y-2">
            <Label className="font-ui">Topic</Label>
            <Input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="Inner Silence" />
          </div>
          <div className="space-y-2">
            <Label className="font-ui">Description</Label>
            <Textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="min-h-[110px] resize-none font-reading"
              placeholder="What this tapasya is about, what attention to keep, and what the journey is guiding people towards."
            />
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="font-ui">Duration (days)</Label>
              <Input type="number" min="1" value={durationDays} onChange={(event) => setDurationDays(Number(event.target.value) || 1)} />
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-background/80 px-4 py-3">
              <Switch checked={isPublished} onCheckedChange={setIsPublished} />
              <Label className="font-ui text-sm">Make this visible to readers</Label>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="editor-panel rounded-[28px]">
        <CardHeader>
          <CardTitle className="font-ui text-base flex items-center gap-2">
            <Upload className="w-4 h-4 text-primary" />
            Days File
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <AdminTextUploadField
            title="Tapasya Days TXT"
            description="Upload one plain `.txt` file for the full journey. Use `Day:`, `Title:`, optional `Practice:`, optional `Media:`, optional `Discussion:`, then the day's reading content. Separate days with `---`."
            buttonLabel="Upload Tapasya TXT"
            fileName={daysSourceName}
            statusText={dayCountPreview ? `${dayCountPreview} days ready` : "No file loaded yet"}
            templateName="tapasya-template.txt"
            templateText={`Day: 1
Title: Enter The Inner Space
Practice: Three silence pauses today
Media: https://...
Discussion:
- What distracted you?
- What helped you?
Reading content here...
---
Day: 2
Title: Remembrance In Action
Practice: ...
Reading content here...
`}
            onFileRead={handleDaysTxtFile}
          />
          <Textarea
            value={daysInput}
            onChange={(event) => setDaysInput(event.target.value)}
            placeholder={`Day: 1
Title: Enter The Inner Space
Practice: Three silence pauses today
Media: https://...
Discussion:
- What distracted you?
- What helped you?
Reading content here...
---
Day: 2
Title: Remembrance In Action
...`}
            className="min-h-[320px] resize-none font-reading"
          />
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="rounded-2xl border border-border/70 bg-background/80 px-4 py-3">
          <p className="text-[11px] font-ui uppercase tracking-[0.16em] text-muted-foreground">
            {editingSeriesId ? "Editing" : "New series"}
          </p>
          <p className="mt-1 text-sm font-ui text-foreground">
            {editingSeriesId ? "Update this series and replace its days log." : "Create the series, then publish whenever it is ready."}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {editingSeriesId && (
            <Button variant="ghost" onClick={resetForm} className="font-ui">
              Cancel Edit
            </Button>
          )}
          <Button
            onClick={() => saveMutation.mutate()}
            disabled={!title || !topic || !daysInput.trim() || saveMutation.isPending}
            className="font-ui rounded-xl px-5"
          >
            <Save className="mr-1.5 h-4 w-4" />
            {saveMutation.isPending ? "Saving..." : editingSeriesId ? "Update Tapasya" : "Save Tapasya"}
          </Button>
        </div>
      </div>

      <Card className="admin-shell-card rounded-[26px]">
        <CardHeader>
          <CardTitle className="font-ui text-base flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" />
            Existing Series
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {isLoading ? (
            <p className="text-sm font-ui text-muted-foreground">Loading...</p>
          ) : seriesList.length === 0 ? (
            <p className="text-sm font-ui text-muted-foreground">No Tapasya series yet.</p>
          ) : (
            seriesList.map((series) => (
              <div key={series.id} className="feed-card flex items-center justify-between gap-3 rounded-[22px] px-4 py-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-ui font-medium text-foreground">{series.title}</p>
                    <span className="rounded-full border border-border/70 bg-background/80 px-2.5 py-1 text-[10px] font-ui text-muted-foreground">
                      {series.duration_days} days
                    </span>
                    {!series.is_published && (
                      <span className="rounded-full border border-border/70 bg-background/80 px-2.5 py-1 text-[10px] font-ui text-muted-foreground">
                        Draft
                      </span>
                    )}
                  </div>
                  <p className="mt-1 truncate text-xs font-reading text-muted-foreground">{series.topic}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => loadSeriesForEdit(series.id)}>
                    <PenLine className="h-4 w-4" />
                  </Button>
                  <Switch checked={series.is_published} onCheckedChange={(checked) => togglePublish.mutate({ id: series.id, published: checked })} />
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteSeries.mutate(series.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminTapasyaManager;
