import { useMemo, useState, useEffect, lazy, Suspense } from 'react';
import { IncidentList } from '@/components/IncidentList';
import { IncidentDetail } from '@/components/IncidentDetail';
import { IncidentMap } from '@/components/IncidentMap';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useIncidents } from '@/hooks/useIncidents';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { PageTransition } from '@/components/ui/PageTransition';
import { IncidentCategoryChart, TopIncidentsChart, HealthTrendChart } from '@/components/visualizations';

const DashboardScene = lazy(() => import('@/components/3d/DashboardScene').then(m => ({ default: m.DashboardScene })));

export default function DashboardPage() {
  const { data, loading, error, reload } = useIncidents();
  const [selectedId, setSelectedId] = useState(null);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const ranked = useMemo(
    () => [...data].sort((a, b) => (b.score_total ?? 0) - (a.score_total ?? 0)),
    [data],
  );
  const selected = ranked.find((i) => i.id === selectedId) ?? null;
  const collapsed = ranked.reduce((s, i) => s + (i.ticket_count ?? 0), 0);
  const avgScore = ranked.length ? ranked.reduce((s, i) => s + (i.score_total ?? 0), 0) / ranked.length : 0;

  return (
    <PageTransition>
      <DashboardLayout>
        {/* Hero Section */}
        <section className="relative mb-6 overflow-hidden rounded-2xl border border-white/5 bg-card/30 p-6 backdrop-blur-md">
          <div className="absolute inset-0 z-0 opacity-50">
            <Suspense fallback={null}>
              <DashboardScene />
            </Suspense>
          </div>
          
          <div className="relative z-10">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h1 className="font-lexend text-2xl font-bold text-white">Command Center</h1>
                <p className="text-sm text-muted-foreground">Real-time municipal grievance monitoring</p>
              </div>
              <div className="flex flex-col items-end">
                <span className="font-mono text-xl font-bold tracking-widest text-primary shadow-primary/20 drop-shadow-md">
                  {time.toLocaleTimeString('en-US', { hour12: false })}
                </span>
                <span className="text-xs uppercase tracking-wider text-muted-foreground">
                  IST (UTC+5:30)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <ScrollReveal delay={0.1}>
                <div className="group rounded-xl border border-white/10 bg-black/40 p-4 transition-all hover:scale-105 hover:bg-black/60 hover:shadow-[0_0_15px_rgba(34,197,94,0.15)]">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Active Incidents</p>
                  <p className="mt-2 font-mono text-3xl font-bold text-white">
                    <AnimatedCounter value={ranked.length} />
                  </p>
                </div>
              </ScrollReveal>
              
              <ScrollReveal delay={0.2}>
                <div className="group rounded-xl border border-white/10 bg-black/40 p-4 transition-all hover:scale-105 hover:bg-black/60 hover:shadow-[0_0_15px_rgba(34,197,94,0.15)]">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Citizen Reports</p>
                  <p className="mt-2 font-mono text-3xl font-bold text-white">
                    <AnimatedCounter value={collapsed} />
                  </p>
                </div>
              </ScrollReveal>
              
              <ScrollReveal delay={0.3}>
                <div className="group rounded-xl border border-white/10 bg-black/40 p-4 transition-all hover:scale-105 hover:bg-black/60 hover:shadow-[0_0_15px_rgba(34,197,94,0.15)]">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Avg Priority Score</p>
                  <p className="mt-2 font-mono text-3xl font-bold text-primary">
                    <AnimatedCounter value={avgScore} decimals={1} />
                  </p>
                </div>
              </ScrollReveal>
              
              <ScrollReveal delay={0.4}>
                <div className="group rounded-xl border border-white/10 bg-black/40 p-4 transition-all hover:scale-105 hover:bg-black/60 hover:shadow-[0_0_15px_rgba(34,197,94,0.15)]">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">System Status</p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="size-3 animate-pulse rounded-full bg-primary shadow-[0_0_10px_rgba(34,197,94,0.8)]" />
                    <p className="font-mono text-xl font-bold text-white">OPERATIONAL</p>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* Existing Grid Layout */}
        <ScrollReveal delay={0.5}>
          <div className="grid gap-4 lg:grid-cols-[minmax(340px,420px)_1fr] lg:items-start">
            <Card className="overflow-hidden">
              <CardHeader>
                <CardTitle>Priority queue</CardTitle>
                {!loading && !error ? (
                  <Badge variant="confidence">
                    {collapsed} tickets → {ranked.length} incidents
                  </Badge>
                ) : null}
              </CardHeader>
              <div className="max-h-[calc(100vh-28rem)] overflow-y-auto">
                <IncidentList
                  incidents={ranked}
                  loading={loading}
                  error={error}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                  onRetry={reload}
                />
              </div>
            </Card>

            <div className="grid gap-4 xl:grid-cols-2 xl:items-start">
              <IncidentDetail incident={selected} />
              <div className="h-[24rem] xl:h-[calc(100vh-28rem)]">
                <IncidentMap incidents={ranked} selectedId={selectedId} onSelect={setSelectedId} />
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Advanced data visualizations */}
        <ScrollReveal delay={0.6}>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <IncidentCategoryChart incidents={ranked} />
            <TopIncidentsChart incidents={ranked} onSelect={setSelectedId} />
            <HealthTrendChart incidents={ranked} />
          </div>
        </ScrollReveal>
      </DashboardLayout>
    </PageTransition>
  );
}
