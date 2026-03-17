import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type AppRole =
  | "owner"
  | "admin"
  | "moderator"
  | "user"
  | "murli_editor"
  | "tapasya_editor"
  | "discussion_moderator"
  | "quiz_editor"
  | "summary_editor";

export interface AdminPermissions {
  isOwner: boolean;
  isAdmin: boolean;
  canAccessAdmin: boolean;
  canManageUsers: boolean;
  canManageMurlis: boolean;
  canPreviewFutureMurlis: boolean;
  canManageTapasya: boolean;
  canModerateDiscussions: boolean;
  canManageQuizzes: boolean;
  canManageSummaries: boolean;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isAdmin: boolean;
  roles: AppRole[];
  permissions: AdminPermissions;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, displayName?: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const defaultPermissions: AdminPermissions = {
  isOwner: false,
  isAdmin: false,
  canAccessAdmin: false,
  canManageUsers: false,
  canManageMurlis: false,
  canPreviewFutureMurlis: false,
  canManageTapasya: false,
  canModerateDiscussions: false,
  canManageQuizzes: false,
  canManageSummaries: false,
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [permissions, setPermissions] = useState<AdminPermissions>(defaultPermissions);
  const [loading, setLoading] = useState(true);

  const loadPermissions = async (userId: string) => {
    const [rolesRes, permissionsRes] = await Promise.all([
      supabase.rpc("get_user_roles", { _user_id: userId }),
      supabase.rpc("get_user_permissions", { _user_id: userId }),
    ]);

    const nextRoles = (rolesRes.data ?? []) as AppRole[];
    const rawPermissions = (permissionsRes.data ?? {}) as Record<string, boolean>;
    const nextPermissions: AdminPermissions = {
      isOwner: Boolean(rawPermissions.is_owner),
      isAdmin: Boolean(rawPermissions.is_admin),
      canAccessAdmin: Boolean(rawPermissions.can_access_admin),
      canManageUsers: Boolean(rawPermissions.can_manage_users),
      canManageMurlis: Boolean(rawPermissions.can_manage_murlis),
      canPreviewFutureMurlis: Boolean(rawPermissions.can_preview_future_murlis),
      canManageTapasya: Boolean(rawPermissions.can_manage_tapasya),
      canModerateDiscussions: Boolean(rawPermissions.can_moderate_discussions),
      canManageQuizzes: Boolean(rawPermissions.can_manage_quizzes),
      canManageSummaries: Boolean(rawPermissions.can_manage_summaries),
    };

    setRoles(nextRoles);
    setPermissions(nextPermissions);
    setIsAdmin(nextPermissions.canAccessAdmin);
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        if (session?.user) {
          setTimeout(() => loadPermissions(session.user.id), 0);
        } else {
          setIsAdmin(false);
          setRoles([]);
          setPermissions(defaultPermissions);
        }
        setLoading(false);
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        loadPermissions(session.user.id);
      } else {
        setRoles([]);
        setPermissions(defaultPermissions);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error as Error | null };
  };

  const signUp = async (email: string, password: string, displayName?: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName },
        emailRedirectTo: window.location.origin,
      },
    });
    return { error: error as Error | null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, session, isAdmin, roles, permissions, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
