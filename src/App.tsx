import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/hooks/useAuth";

const Index = lazy(() => import("./pages/Index"));
const MurliHome = lazy(() => import("./pages/MurliHome"));
const MurliReflectionPage = lazy(() => import("./pages/MurliReflectionPage"));
const MurliArchive = lazy(() => import("./pages/MurliArchive"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Auth = lazy(() => import("./pages/Auth"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const Tapasya = lazy(() => import("./pages/Tapasya"));
const TapasyaJourney = lazy(() => import("./pages/TapasyaJourney"));

const queryClient = new QueryClient();

const RouteLoader = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="text-center">
      <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-3" />
      <p className="text-sm text-muted-foreground font-ui">Loading...</p>
    </div>
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider
      attribute="class"
      defaultTheme="serene"
      enableSystem={false}
      disableTransitionOnChange
      themes={["serene"]}
    >
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <Suspense fallback={<RouteLoader />}>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/murli" element={<MurliHome />} />
                <Route path="/murli/reflection" element={<MurliReflectionPage />} />
                <Route path="/murli/discussion" element={<MurliReflectionPage />} />
                <Route path="/murli/quiz" element={<MurliReflectionPage />} />
                <Route path="/murli/insights" element={<MurliReflectionPage />} />
                <Route path="/murli/calendar" element={<MurliArchive />} />
                <Route path="/murli/archive" element={<MurliArchive />} />
                <Route path="/tapasya" element={<Tapasya />} />
                <Route path="/tapasya/:seriesId" element={<TapasyaJourney />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
