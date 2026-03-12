import React from 'react';
import {
  BarChart as ReBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

export default function BarChart({ data, xKey, yKey, loading }) {
  if (loading) return <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>Loading...</div>;
  if (!data?.length) return <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>No data</div>;

  return (
    <ResponsiveContainer width="100%" height={220}>
      <ReBarChart data={data} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
        <XAxis
          type="number"
          tick={{ fill: 'var(--text-muted)', fontSize: 10, fontFamily: 'var(--font-mono)' }}
          tickLine={false} axisLine={false}
        />
        <YAxis
          type="category"
          dataKey={xKey}
          tick={{ fill: 'var(--text-dim)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
          tickLine={false} axisLine={false}
          width={100}
        />
        <Tooltip
          contentStyle={{
            background: 'var(--bg-card)', border: '1px solid var(--border-bright)',
            borderRadius: 6, fontFamily: 'var(--font-mono)', fontSize: 12,
          }}
        />
        <Bar dataKey={yKey} fill="var(--accent2)" radius={[0, 4, 4, 0]} maxBarSize={18} />
      </ReBarChart>
    </ResponsiveContainer>
  );
}
