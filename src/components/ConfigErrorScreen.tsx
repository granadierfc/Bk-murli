const ConfigErrorScreen = ({ missingKeys }: { missingKeys: string[] }) => {
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4">
      <div className="max-w-xl w-full rounded-[28px] border border-border bg-card p-6 shadow-card">
        <p className="text-[10px] font-ui uppercase tracking-[0.24em] text-primary mb-2">
          Configuration Required
        </p>
        <h1 className="text-2xl font-ui font-semibold text-foreground mb-3">
          Local environment variables are missing
        </h1>
        <p className="text-sm font-reading text-muted-foreground mb-4">
          Copy `.env.example` to `.env` and fill in your Supabase project details before running the app.
        </p>
        <div className="rounded-2xl bg-background/80 border border-border p-4 mb-4">
          <p className="text-xs font-ui text-muted-foreground mb-2">Missing keys</p>
          <ul className="space-y-1">
            {missingKeys.map((key) => (
              <li key={key} className="text-sm font-ui text-foreground">
                {key}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-primary/5 border border-primary/10 p-4">
          <p className="text-xs font-ui text-primary mb-2">Quick start</p>
          <pre className="text-xs font-ui whitespace-pre-wrap text-foreground">
{`cp .env.example .env
npm install
npm run dev`}
          </pre>
        </div>
      </div>
    </div>
  );
};

export default ConfigErrorScreen;
