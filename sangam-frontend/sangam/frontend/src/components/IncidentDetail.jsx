import { MousePointerClick } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { ScoreAnatomy } from './ScoreAnatomy';
import { SourceTickets } from './SourceTickets';

const label = (s) => s.replace(/_/g, ' ');
const days = (iso) => Math.max(0, Math.floor((Date.now() - new Date(iso)) / 86_400_000));

export function IncidentDetail({ incident }) {
  if (!incident) {
    return (
      <Card className="h-full">
        <EmptyState
          icon={MousePointerClick}
          title="Select an incident"
          description="Every rank on this screen is arithmetic over stored facts. Pick one to see the terms behind it."
        />
      </Card>
    );
  }

  const facts = [
    ['Tickets collapsed', incident.ticket_count],
    ['Distinct citizens', incident.distinct_reporters],
    ['Cluster confidence', `${Math.round(incident.cluster_confidence * 100)}%`],
    ['Structure', incident.is_linear ? `Linear · ${incident.span_m} m` : 'Point event'],
    ['Ward', incident.ward_name],
    ['Open for', `${days(incident.first_seen)} days`],
  ];

  return (
    <motion.div
      key={incident?.id}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
      className="h-full flex flex-col"
    >
      <Card className="flex h-full flex-col overflow-hidden dark:glow-green">
        <CardHeader className="flex-wrap">
        <CardTitle className="capitalize">{label(incident.category)}</CardTitle>
        {incident.is_linear ? <Badge variant="asset">Systemic asset failure</Badge> : null}
      </CardHeader>

      <CardContent>
        <ScoreAnatomy
          score={incident.score_total}
          components={incident.score_components}
          weightsVersion={incident.weights_version}
        />
      </CardContent>

      <dl className="grid grid-cols-2 gap-px border-y border-border bg-border sm:grid-cols-3">
        {facts.map(([k, v], i) => (
          <div key={k} className="bg-card px-4 py-3 animate-in fade-in slide-in-from-bottom-2 fill-mode-both" style={{ animationDelay: `${i * 100}ms` }}>
            <dt className="font-mono text-[0.65rem] uppercase tracking-wider text-muted-foreground">{k}</dt>
            <dd className="mt-0.5 font-semibold">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <SourceTickets tickets={incident.tickets} total={incident.ticket_count} />
      </div>
      </Card>
    </motion.div>
  );
}
