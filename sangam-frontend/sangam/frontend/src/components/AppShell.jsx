export function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-baseline gap-x-3 gap-y-1 px-4 py-3 sm:px-6">
          <span className="font-display text-lg font-bold tracking-tight">
            SANGAM
          </span>
          <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground">
            Officer console
          </span>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-[1600px] px-4 py-4 sm:px-6">
        {children}
      </main>
    </div>
  );
}
