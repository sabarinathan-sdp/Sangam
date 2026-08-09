import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';

const label = (s) => s.replace(/_/g, ' ');

/**
 * Top-5 highest-priority incidents by score, rendered as a horizontal bar chart.
 * The score here is the exact same arithmetic shown in IncidentDetail/ScoreAnatomy,
 * so the ranking is fully auditable.
 */
export function TopIncidentsChart({ incidents = [], onSelect }) {
  const data = useMemo(
    () =>
      [...incidents]
        .sort((a, b) => (b.score_total ?? 0) - (a.score_total ?? 0))
        .slice(0, 5)
        .map((inc) => ({
          id: inc.id,
          name: label(inc.category),
          score: inc.score_total ?? 0,
          hazard: inc.hazard_flags?.length > 0,
        })),
    [incidents]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.25 }}
      className="h-full"
    >
      <Card className="h-full">
        <CardHeader>
          <CardTitle>Top Priority Incidents</CardTitle>
        </CardHeader>
        <div className="h-56 w-full p-2">
          {data.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} layout="vertical" margin={{ left: 12, right: 24 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={70} tick={{ fill: 'var(--color-muted-foreground)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(34,197,94,0.08)' }}
                  contentStyle={{
                    background: 'rgba(15,23,42,0.9)',
                    border: '1px solid rgba(34,197,94,0.2)',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  labelStyle={{ color: '#e2e8f0' }}
                  itemStyle={{ color: '#4ade80' }}
                />
                <Bar
                  dataKey="score"
                  radius={[0, 6, 6, 0]}
                  animationDuration={600}
                  onClick={(entry) => onSelect?.(entry.id)}
                  className="cursor-pointer"
                >
                  <LabelList dataKey="score" position="right" fill="#4ade80" fontSize={11} formatter={(v) => v.toFixed(1)} />
                  {data.map((d) => (
                    <Cell key={d.id} fill={d.hazard ? '#ef4444' : '#22c55e'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
              No incident data
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
}

export default TopIncidentsChart;
