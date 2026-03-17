import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageSquare, LogOut, FileText, Flame, Shield, CalendarDays } from "lucide-react";
import AdminQAModeration from "@/components/admin/AdminQAModeration";
import AdminSummaryWriter from "@/components/admin/AdminSummaryWriter";
import AdminTapasyaManager from "@/components/admin/AdminTapasyaManager";
import AdminRoleManager from "@/components/admin/AdminRoleManager";
import AdminPublishingManager from "@/components/admin/AdminPublishingManager";
import AdminErrorBoundary from "@/components/admin/AdminErrorBoundary";

const AdminDashboard = () => {
  const { user, permissions, loading, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState("publishing");

  const availableTabs = useMemo(
    () =>
      [
        {
          value: "publishing",
          label: "Publishing",
          icon: CalendarDays,
          visible: permissions.canManageMurlis || permissions.canManageQuizzes,
          content: (
            <AdminPublishingManager
              canManageMurlis={permissions.canManageMurlis}
              canManageQuizzes={permissions.canManageQuizzes}
            />
          ),
        },
        {
          value: "moderation",
          label: "Discussions",
          icon: MessageSquare,
          visible: permissions.canModerateDiscussions,
          content: <AdminQAModeration />,
        },
        {
          value: "summaries",
          label: "Weekly Summaries",
          icon: FileText,
          visible: permissions.canManageSummaries,
          content: <AdminSummaryWriter />,
        },
        { value: "tapasya", label: "Tapasya", icon: Flame, visible: permissions.canManageTapasya, content: <AdminTapasyaManager /> },
        { value: "roles", label: "Roles", icon: Shield, visible: permissions.canManageUsers, content: <AdminRoleManager /> },
      ].filter((tab) => tab.visible),
    [permissions],
  );

  useEffect(() => {
    if (availableTabs.length === 0) return;
    if (!availableTabs.some((tab) => tab.value === activeTab)) {
      setActiveTab(availableTabs[0].value);
    }
  }, [activeTab, availableTabs]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground font-ui">Loading...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/admin/login" replace />;
  if (!permissions.canAccessAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-lg font-ui text-foreground mb-2">Access Denied</p>
          <p className="text-sm text-muted-foreground font-ui mb-4">You don't have admin privileges.</p>
          <Button variant="outline" onClick={signOut}>Sign Out</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="spiritual-shell min-h-screen bg-background">
      <header className="glass-strip sticky top-0 z-50 border-b border-border px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold font-ui text-foreground">Admin Dashboard</h1>
            <p className="text-xs text-muted-foreground font-ui">Manage Murli, Tapasya, moderation, and publishing</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild>
              <a href="/" className="font-ui text-sm">← Back to App</a>
            </Button>
            <Button variant="outline" size="sm" onClick={signOut}>
              <LogOut className="w-3.5 h-3.5 mr-1.5" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="admin-shell-card rounded-[30px] p-4 sm:p-5 mb-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-primary font-ui font-semibold">Control Room</p>
              <h2 className="mt-2 text-2xl font-ui font-semibold text-foreground">Publishing and moderation in one place</h2>
              <p className="mt-2 text-sm font-reading text-muted-foreground max-w-3xl">
                Load content, schedule future Murli days, review community posts, and maintain Tapasya journeys without leaving this space.
              </p>
            </div>
            <div className="rounded-2xl bg-background/80 border border-border px-4 py-3 min-w-[220px]">
              <p className="text-[11px] font-ui text-muted-foreground uppercase tracking-[0.18em]">Signed in as</p>
              <p className="mt-1 text-sm font-ui font-medium text-foreground break-all">{user.email}</p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6 h-auto flex-wrap justify-start rounded-[22px] bg-card/80 p-1.5 border border-border/70">
            {availableTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <TabsTrigger key={tab.value} value={tab.value} className="font-ui">
                  <Icon className="w-4 h-4 mr-1.5" />
                  {tab.label}
                </TabsTrigger>
              );
            })}
          </TabsList>

          {availableTabs.map((tab) => (
            <TabsContent key={tab.value} value={tab.value}>
              <AdminErrorBoundary>{tab.content}</AdminErrorBoundary>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;
