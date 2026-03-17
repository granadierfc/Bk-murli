import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { BookOpen, Sparkles, CalendarDays, ChevronLeft, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/murli", label: "Read", icon: BookOpen },
  { to: "/murli/reflection", label: "Reflect", icon: Sparkles },
  { to: "/murli/calendar", label: "Calendar", icon: CalendarDays },
];

const MurliLayout = ({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) => {
  const location = useLocation();
  const sharedSearch = location.search || "";

  return (
    <div className="spiritual-shell min-h-screen bg-background">
      <header className="glass-strip sticky top-0 z-50 border-b border-border">
        <div className="max-w-5xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Link to="/" className="rounded-full p-2 hover:bg-background/60 transition-colors">
                <ChevronLeft className="w-4 h-4 text-muted-foreground" />
              </Link>
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-ui font-semibold uppercase tracking-[0.18em] text-primary">
                  <BookOpen className="w-3.5 h-3.5" />
                  Murli
                </span>
                <div className="mt-1.5">
                  <h1 className="text-base sm:text-lg font-ui font-semibold text-foreground truncate">{title}</h1>
                  <p className="text-[11px] sm:text-xs font-ui text-muted-foreground truncate">{subtitle}</p>
                </div>
              </div>
            </div>

            <Link
              to="/tapasya"
              className="hidden sm:inline-flex items-center gap-1 rounded-xl border border-accent/20 bg-accent/5 px-3 py-2 text-xs font-ui text-accent whitespace-nowrap"
            >
              <Flame className="w-3.5 h-3.5" />
              Tapasya
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-4 sm:pb-6">
        <nav className="glass-strip rounded-[22px] border border-border px-2 py-2 mb-5">
          <div className="flex gap-1 overflow-x-auto no-scrollbar">
            {navItems.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={`${item.to}${sharedSearch}`}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-ui font-medium whitespace-nowrap transition-all",
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>

        {children}
      </div>
    </div>
  );
};

export default MurliLayout;
