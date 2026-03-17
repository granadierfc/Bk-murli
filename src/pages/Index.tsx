import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BookOpen,
  Flame,
  Sun,
  User,
  LogOut,
  ChevronRight,
  MessageCircleMore,
  CalendarDays,
  Compass,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const quickActions = [
  {
    title: "Read Murli",
    subtitle: "Open today’s reader and move card by card.",
    to: "/murli",
    icon: BookOpen,
  },
  {
    title: "Reflect",
    subtitle: "Ask a question or read what others shared.",
    to: "/murli/reflection",
    icon: MessageCircleMore,
  },
  {
    title: "Calendar",
    subtitle: "Return to any available Murli date.",
    to: "/murli/calendar",
    icon: CalendarDays,
  },
];

const journeyActions = [
  {
    title: "Continue Tapasya",
    subtitle: "Enter the active journey and follow the day log.",
    to: "/tapasya",
    icon: Flame,
  },
  {
    title: "Murli Space",
    subtitle: "Use the reading flow, reflection feed, and quiz.",
    to: "/murli",
    icon: Compass,
  },
];

const Index = () => {
  const { user, signOut, loading: authLoading } = useAuth();

  return (
    <div className="spiritual-shell min-h-screen bg-background">
      <header className="glass-strip sticky top-0 z-50 border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
              <Sun className="h-4.5 w-4.5 text-primary" />
            </div>
            <div>
              <h1 className="font-ui text-base font-semibold leading-tight text-foreground">
                Murli Flow
              </h1>
              <p className="font-ui text-xs text-muted-foreground">
                Daily reading, reflection, and spiritual journeys
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!authLoading &&
              (user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-full">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                        <User className="h-4 w-4 text-primary" />
                      </div>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <div className="px-2 py-1.5 text-sm font-ui text-muted-foreground">
                      {user.email}
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => signOut()} className="cursor-pointer">
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link to="/auth">
                  <Button variant="outline" size="sm" className="rounded-xl font-ui">
                    Sign In
                  </Button>
                </Link>
              ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
        <section className="landing-grid landing-orb soft-panel rounded-[36px] px-5 py-6 sm:px-7 sm:py-8">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.9fr] lg:items-start">
            <div>
              <div className="mb-4 flex flex-wrap gap-2">
                <span className="story-chip rounded-full px-3 py-1 text-[11px] font-ui font-medium text-muted-foreground">
                  Read one day at a time
                </span>
                <span className="story-chip rounded-full px-3 py-1 text-[11px] font-ui font-medium text-muted-foreground">
                  Ask, reflect, continue
                </span>
              </div>

              <h2 className="max-w-2xl font-ui text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
                Choose where you want to enter today.
              </h2>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {quickActions.map((action) => (
                  <motion.div key={action.title} whileHover={{ y: -3 }} transition={{ duration: 0.18 }}>
                    <Link to={action.to} className="action-card block rounded-[24px] p-4 transition-all duration-200">
                      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10">
                        <action.icon className="h-4.5 w-4.5 text-primary" />
                      </div>
                      <h3 className="font-ui text-base font-semibold text-foreground">
                        {action.title}
                      </h3>
                      <p className="mt-1.5 font-reading text-sm leading-relaxed text-muted-foreground">
                        {action.subtitle}
                      </p>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="soft-panel rounded-[30px] p-5">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/8 px-3 py-1 text-[10px] font-ui font-semibold uppercase tracking-[0.2em] text-primary">
                <Sparkles className="h-3.5 w-3.5" />
                Start Here
              </div>

              <div className="space-y-3">
                <motion.div whileHover={{ x: 2 }} transition={{ duration: 0.18 }}>
                  <Link to="/murli" className="action-card flex items-start gap-3 rounded-[22px] p-4 transition-all duration-200">
                    <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10">
                      <BookOpen className="h-4.5 w-4.5 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-ui text-base font-semibold text-foreground">
                        Today&apos;s Murli
                      </h3>
                      <p className="mt-1 font-reading text-sm text-muted-foreground">
                        Open the reader and move through the day in a calmer card flow.
                      </p>
                    </div>
                    <ChevronRight className="mt-1 h-4 w-4 text-muted-foreground" />
                  </Link>
                </motion.div>

                <motion.div whileHover={{ x: 2 }} transition={{ duration: 0.18 }}>
                  <Link to="/tapasya" className="action-card flex items-start gap-3 rounded-[22px] p-4 transition-all duration-200">
                    <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-2xl bg-secondary">
                      <Flame className="h-4.5 w-4.5 text-foreground" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-ui text-base font-semibold text-foreground">
                        Continue Tapasya
                      </h3>
                      <p className="mt-1 font-reading text-sm text-muted-foreground">
                        Follow the current journey, day log, teachings, and reflections.
                      </p>
                    </div>
                    <ChevronRight className="mt-1 h-4 w-4 text-muted-foreground" />
                  </Link>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="soft-panel rounded-[30px] p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-primary/10">
                <Compass className="h-4.5 w-4.5 text-primary" />
              </div>
              <div>
                <h3 className="font-ui text-lg font-semibold text-foreground">
                  Murli Space
                </h3>
                <p className="font-ui text-xs text-muted-foreground">
                  Read, reflect, and return by date
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Link to="/murli" className="action-card rounded-[22px] p-4 transition-all duration-200">
                <p className="font-ui text-sm font-semibold text-foreground">Reader</p>
                <p className="mt-1.5 font-reading text-sm text-muted-foreground">
                  Full and quick reading with cleaner card-based pacing.
                </p>
              </Link>
              <Link to="/murli/reflection" className="action-card rounded-[22px] p-4 transition-all duration-200">
                <p className="font-ui text-sm font-semibold text-foreground">Questions And Insights</p>
                <p className="mt-1.5 font-reading text-sm text-muted-foreground">
                  Share one thought, open a question, or browse the reflection feed.
                </p>
              </Link>
              <Link to="/murli/reflection?view=quiz" className="action-card rounded-[22px] p-4 transition-all duration-200">
                <p className="font-ui text-sm font-semibold text-foreground">Quiz</p>
                <p className="mt-1.5 font-reading text-sm text-muted-foreground">
                  Use the quiz as a short recall layer after reading.
                </p>
              </Link>
              <Link to="/murli/calendar" className="action-card rounded-[22px] p-4 transition-all duration-200">
                <p className="font-ui text-sm font-semibold text-foreground">Calendar</p>
                <p className="mt-1.5 font-reading text-sm text-muted-foreground">
                  Move back to any available day without crowding the main reader.
                </p>
              </Link>
            </div>
          </div>

          <div className="soft-panel rounded-[30px] p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-secondary">
                <Flame className="h-4.5 w-4.5 text-foreground" />
              </div>
              <div>
                <h3 className="font-ui text-lg font-semibold text-foreground">
                  Tapasya
                </h3>
                <p className="font-ui text-xs text-muted-foreground">
                  Day-wise journeys and daily practice
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {journeyActions.map((action) => (
                <Link
                  key={action.title}
                  to={action.to}
                  className="action-card flex items-start gap-3 rounded-[22px] p-4 transition-all duration-200"
                >
                  <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-2xl bg-background">
                    <action.icon className="h-4.5 w-4.5 text-foreground" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-ui text-sm font-semibold text-foreground">
                      {action.title}
                    </h4>
                    <p className="mt-1.5 font-reading text-sm text-muted-foreground">
                      {action.subtitle}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Index;
