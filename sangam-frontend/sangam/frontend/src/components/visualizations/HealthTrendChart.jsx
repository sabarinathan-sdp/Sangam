import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';

const days = (iso) => Math.max(0, Math.floor((Date.now() - new Date(iso)) / 86_400_000));

/**
 * "System health" trend: the average priority score bucketed by days-open.
 * Gives a quick visual heartbeat of whether high-priority issues are ageing or
 * being cleared. Pure derived data from the existing API response — no fake
 * numbers injected.
 */
export function HealthTrendChart({ incidents = [] }) {
  const data = useMemo(() => {
    const buckets = {};
    incidents.forEach((inc) => {
      const age = days(inc.first_seen);
      const bucket = Math.min(Math.floor(age / 2) * 2, 14); // clusters of 2 days, capped at 14+
      if (!buckets[bucket]) buckets[bucket] = { total: 0, count: 0 };
      buckets[bucket].total += inc.score_total ?? 0;
      buckets[bucket].count += 1;
    });
    return Object.entries(buckets)
      .sort(([a], [b]) => a - b)
      .map(([bucket, v]) => ({
        bucket: `${bucket === 14 ? '14+' : bucket}d`,
        score: Number((v.total / v.count).toFixed(1)),
      }));
  }, [incidents]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.35 }}
      className="h-full"
    >
      <Card className="h-full">
        <CardHeader>
          <CardTitle>Priority Trend by Age</CardTitle>
        </CardHeader>
        <div className="h-40 w-full p-2">
          {data.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ left: 12, right: 12 }}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22c55e" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(148,163,184,0.1)" vertical={false} />
                <XAxis dataKey="bucket" tick={{ fill: 'var(--color-muted-foreground)', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(15,23,42,0.9)',
                    border: '1px solid rgba(34,197,94,0.2)',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  labelStyle={{ color: '#e2e8f0' }}
                  itemStyle={{ color: '#4ade80' }}
                />
                <Area type="monotone" dataKey="score" stroke="#22c55e" fill="url(#scoreGrad)" strokeWidth={2} animationDuration={600} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
              Loading trend data
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
}

export default HealthTrendChart;
