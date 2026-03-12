import React, { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = ['#00ff88', '#0ea5e9', '#f59e0b', '#a78bfa', '#fb7185', '#34d399', '#60a5fa'];

export default function DonutChart({ data, nameKey = 'type', valueKey = 'count', loading }) {
  if (loading) return <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>Loading...</div>;
  if (!data?.length) return <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>No data</div>;

  const total = data.reduce((s, d) => s + d[valueKey], 0);

  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={80}
          paddingAngle={2}
          dataKey={valueKey}
          nameKey={nameKey}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="none" />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            background: 'var(--bg-card)', border: '1px solid var(--border-bright)',
            borderRadius: 6, fontFamily: 'var(--font-mono)', fontSize: 12,
          }}
          formatter={(v, n) => [`${v.toLocaleString()} (${((v/total)*100).toFixed(1)}%)`, n]}
        />
        <Legend
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-dim)' }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
