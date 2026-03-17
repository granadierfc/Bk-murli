import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, Flame, BookOpen, Home, Compass } from "lucide-react";
import { cn } from "@/lib/utils";

const TapasyaLayout = ({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) => {
  const location = useLocation();

  return (
    <div className="spiritual-shell min-h-screen bg-background">
      <header className="glass-strip sticky top-0 z-50 border-b border-border">
        <div className="max-w-3xl mx-auto flex items-center justify-between px-4 py-3 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link to="/" className="rounded-full p-2 hover:bg-background/60 transition-colors">
              <ArrowLeft className="w-4 h-4 text-muted-foreground" />
            </Link>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2.5 py-1 text-[10px] font-ui font-semibold uppercase tracking-[0.18em] text-accent">
                <Flame className="w-3.5 h-3.5" />
                Tapasya
              </div>
              <h1 className="text-lg font-ui font-semibold text-foreground truncate mt-1">{title}</h1>
              <p className="text-xs font-ui text-muted-foreground truncate">{subtitle}</p>
            </div>
          </div>

          <Link
            to="/murli"
            className="hidden sm:inline-flex items-center gap-1 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-xs font-ui text-primary whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Murli
          </Link>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-4 pb-24 sm:pb-6">
        {children}
      </div>

      <nav className="sm:hidden fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-stretch px-2 py-2">
          <Link
            to="/"
            className="inline-flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 text-[11px] font-ui text-muted-foreground transition-colors hover:text-foreground"
          >
            <Home className="h-4 w-4" />
            Home
          </Link>
          <Link
            to="/tapasya"
            className={cn(
              "inline-flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 text-[11px] font-ui transition-colors",
              location.pathname === "/tapasya" ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Compass className="h-4 w-4" />
            Journeys
          </Link>
          <Link
            to="/murli"
            className="inline-flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 text-[11px] font-ui text-muted-foreground transition-colors hover:text-foreground"
          >
            <BookOpen className="h-4 w-4" />
            Murli
          </Link>
        </div>
      </nav>
    </div>
  );
};

export default TapasyaLayout;
