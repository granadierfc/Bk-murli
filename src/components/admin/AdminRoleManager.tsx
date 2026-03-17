import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Shield, ShieldCheck, UserCog, X } from "lucide-react";
import { toast } from "sonner";

import { useAuth, type AppRole } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type UserDirectoryEntry = {
  user_id: string;
  email: string | null;
  display_name: string | null;
  roles: AppRole[] | null;
};

const MANAGEABLE_ROLES: AppRole[] = [
  "owner",
  "admin",
  "murli_editor",
  "tapasya_editor",
  "discussion_moderator",
  "quiz_editor",
  "summary_editor",
];

const roleLabels: Record<AppRole, string> = {
  owner: "Owner",
  admin: "Admin",
  moderator: "Moderator",
  user: "User",
  murli_editor: "Murli Editor",
  tapasya_editor: "Tapasya Editor",
  discussion_moderator: "Discussion Moderator",
  quiz_editor: "Quiz Editor",
  summary_editor: "Summary Editor",
};

const AdminRoleManager = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [selectedRoles, setSelectedRoles] = useState<Record<string, AppRole>>({});

  const { data: directory = [], isLoading } = useQuery({
    queryKey: ["admin-user-directory"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_user_directory");
      if (error) throw error;
      return (data ?? []) as UserDirectoryEntry[];
    },
  });

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return directory;
    return directory.filter((entry) => {
      const haystack = [entry.display_name, entry.email, entry.user_id].filter(Boolean).join(" ").toLowerCase();
      return haystack.includes(term);
    });
  }, [directory, search]);

  const addRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: AppRole }) => {
      const { error } = await supabase.from("user_roles").insert({ user_id: userId, role });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Role added.");
      queryClient.invalidateQueries({ queryKey: ["admin-user-directory"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const removeRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: AppRole }) => {
      const { error } = await supabase.from("user_roles").delete().eq("user_id", userId).eq("role", role);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Role removed.");
      queryClient.invalidateQueries({ queryKey: ["admin-user-directory"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <div className="space-y-6">
      <Card className="admin-shell-card rounded-[28px]">
        <CardHeader>
          <CardTitle className="font-ui text-base flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-primary" />
            Roles And Access
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm font-reading text-muted-foreground">
            Keep ownership with you, then give focused access for Murli, Tapasya, moderation, quizzes, or summaries.
          </p>
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, email, or user id"
            className="font-ui"
          />
        </CardContent>
      </Card>

      <Card className="admin-shell-card rounded-[26px]">
        <CardHeader>
          <CardTitle className="font-ui text-base flex items-center gap-2">
            <UserCog className="w-4 h-4 text-primary" />
            Team Access
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {isLoading ? (
            <p className="text-sm font-ui text-muted-foreground">Loading team access...</p>
          ) : filteredUsers.length === 0 ? (
            <p className="text-sm font-ui text-muted-foreground">No users found.</p>
          ) : (
            filteredUsers.map((entry) => {
              const currentRoles = entry.roles ?? [];
              const nextRole = selectedRoles[entry.user_id] ?? "murli_editor";
              const isSelfOwner = entry.user_id === user?.id && currentRoles.includes("owner");

              return (
                <div key={entry.user_id} className="rounded-[22px] border border-border/70 bg-background/85 p-4">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-ui font-medium text-foreground">
                        {entry.display_name || entry.email || "Unnamed member"}
                      </p>
                      <p className="text-xs font-ui text-muted-foreground break-all">
                        {entry.email || "No email available"}
                      </p>
                      <p className="mt-1 text-[11px] font-ui text-muted-foreground break-all">
                        {entry.user_id}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Select
                        value={nextRole}
                        onValueChange={(value) =>
                          setSelectedRoles((current) => ({ ...current, [entry.user_id]: value as AppRole }))
                        }
                      >
                        <SelectTrigger className="w-[220px] font-ui bg-background">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {MANAGEABLE_ROLES.map((role) => (
                            <SelectItem key={role} value={role}>
                              {roleLabels[role]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        size="sm"
                        className="font-ui"
                        disabled={currentRoles.includes(nextRole) || addRoleMutation.isPending}
                        onClick={() => addRoleMutation.mutate({ userId: entry.user_id, role: nextRole })}
                      >
                        <Shield className="w-3.5 h-3.5 mr-1.5" />
                        Add Role
                      </Button>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {currentRoles.length === 0 ? (
                      <Badge variant="outline" className="font-ui text-xs">
                        No elevated role
                      </Badge>
                    ) : (
                      currentRoles.map((role) => (
                        <Badge key={role} variant="secondary" className="gap-1 px-2.5 py-1 font-ui text-xs">
                          {roleLabels[role]}
                          <button
                            type="button"
                            className="ml-1 rounded-full"
                            disabled={isSelfOwner || removeRoleMutation.isPending}
                            onClick={() => removeRoleMutation.mutate({ userId: entry.user_id, role })}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </Badge>
                      ))
                    )}
                  </div>

                  {isSelfOwner && (
                    <p className="mt-2 text-xs font-reading text-muted-foreground">
                      Your own owner role is protected here to avoid locking yourself out.
                    </p>
                  )}
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminRoleManager;
