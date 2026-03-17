import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PenLine, Save, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface UserNotesProps {
  murliId: string;
}

const UserNotes = ({ murliId }: UserNotesProps) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [content, setContent] = useState("");
  const [isDirty, setIsDirty] = useState(false);

  const { data: note } = useQuery({
    queryKey: ["user-note", user?.id, murliId],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from("user_notes")
        .select("*")
        .eq("user_id", user.id)
        .eq("murli_id", murliId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  useEffect(() => {
    if (note) {
      setContent(note.content);
      setIsDirty(false);
    }
  }, [note]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Must be logged in");
      if (note) {
        const { error } = await supabase
          .from("user_notes")
          .update({ content })
          .eq("id", note.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("user_notes")
          .insert({ user_id: user.id, murli_id: murliId, content });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      setIsDirty(false);
      toast.success("Notes saved");
      queryClient.invalidateQueries({ queryKey: ["user-note", user?.id, murliId] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (!user) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-muted/20 p-6 text-center">
        <LogIn className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
        <p className="text-sm text-muted-foreground font-ui mb-3">Sign in to save personal notes</p>
        <Button variant="outline" size="sm" asChild>
          <a href="/auth">Sign In</a>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <PenLine className="w-4 h-4 text-primary" />
          <h3 className="text-base font-ui font-semibold text-foreground">My Notes</h3>
        </div>
        {isDirty && (
          <Button
            size="sm"
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending}
            className="rounded-xl"
          >
            <Save className="w-3.5 h-3.5 mr-1.5" />
            {saveMutation.isPending ? "Saving..." : "Save"}
          </Button>
        )}
      </div>

      <Textarea
        value={content}
        onChange={(e) => {
          setContent(e.target.value);
          setIsDirty(true);
        }}
        placeholder="Write your personal reflections, notes, or key takeaways from this Murli..."
        className="min-h-[160px] font-reading text-base bg-card border-border resize-none rounded-xl"
      />

      {note && !isDirty && (
        <p className="text-[10px] text-muted-foreground font-ui">
          Last saved {new Date(note.updated_at).toLocaleDateString()}
        </p>
      )}
    </div>
  );
};

export default UserNotes;
