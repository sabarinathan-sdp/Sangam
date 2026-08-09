import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';

const CATEGORY_COLOR = {
  water_supply: '#22c55e',
  sewage: '#06b6d4',
  streetlight: '#f59e0b',
  solid_waste: '#16a34a',
  other: '#64748b',
};

const CATEGORY_LABEL = {
  water_supply: 'Water',
  sewage: 'Sewage',
  streetlight: 'Lighting',
  solid_waste: 'Waste',
  other: 'Other',
};

/**
 * Category distribution of incidents, rendered with Recharts. Bar heights are
 * animated freshly on every data change (the Bar component re-animates from 0).
 */
export function IncidentCategoryChart({ incidents = [] }) {
  const data = useMemo(() => {
    const map = {};
    incidents.forEach((inc) => {
      const key = CATEGORY_LABEL[inc.category] ?? CATEGORY_LABEL.other;
      map[key] = (map[key] ?? 0) + (inc.ticket_count ?? 1);
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [incidents]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15 }}
      className="h-full"
    >
      <Card className="h-full">
        <CardHeader>
          <CardTitle>Category Distribution</CardTitle>
        </CardHeader>
        <div className="h-56 w-full p-2">
          {data.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} layout="vertical" margin={{ left: 12, right: 12 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={60} tick={{ fill: 'var(--color-muted-foreground)', fontSize: 11 }} axisLine={false} tickLine={false} />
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
                <Bar dataKey="value" radius={[0, 6, 6, 0]} animationDuration={600}>
                  {data.map((d) => (
                    <Cell key={d.name} fill={CATEGORY_COLOR.other} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
              No category data
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
}

export default IncidentCategoryChart;

