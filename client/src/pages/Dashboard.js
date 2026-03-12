import React from 'react';
import StatCard from '../components/dashboard/StatCard';
import TimeSeriesChart from '../components/charts/TimeSeriesChart';
import DonutChart from '../components/charts/DonutChart';
import BarChart from '../components/charts/BarChart';
import {
  useRealtimeMetrics, useDailyMetrics, useTimeSeries,
  useEventsByType, useTopPages, useDeviceBreakdown,
} from '../hooks/useAnalytics';
import styles from './Dashboard.module.css';

const now = new Date();
const range = {
  startDate: new Date(now - 7 * 24 * 3600 * 1000).toISOString(),
  endDate: now.toISOString(),
};

export default function Dashboard() {
  const realtime = useRealtimeMetrics(5);
  const daily = useDailyMetrics();
  const timeSeries = useTimeSeries({ ...range, granularity: 'hour' });
  const byType = useEventsByType(range);
  const topPages = useTopPages({ ...range, limit: 8 });
  const devices = useDeviceBreakdown(range);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Dashboard</h1>
          <p className={styles.sub}>Real-time event analytics · auto-refresh every 15s</p>
        </div>
        <div className={styles.badge}>
          <span className={styles.dot} />
          LIVE
        </div>
      </header>

      {/* Realtime strip */}
      <section className={styles.statsRow}>
        <StatCard
          label="Events / 5 min"
          value={realtime.data?.totalEvents?.toLocaleString()}
          sub={`${realtime.data?.eventsPerMinute ?? '—'} / min`}
          loading={realtime.loading}
        />
        <StatCard
          label="Active Sessions"
          value={realtime.data?.uniqueSessions?.toLocaleString()}
          sub="Last 5 minutes"
          accent="var(--accent2)"
          loading={realtime.loading}
        />
        <StatCard
          label="Events Today"
          value={daily.data?.totalEvents?.toLocaleString()}
          sub={`${daily.data?.uniqueUsers ?? '—'} unique users`}
          accent="var(--warn)"
          loading={daily.loading}
        />
        <StatCard
          label="Sessions Today"
          value={daily.data?.uniqueSessions?.toLocaleString()}
          sub="Unique sessions"
          accent="#a78bfa"
          loading={daily.loading}
        />
      </section>

      {/* Time series */}
      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <span>Event Volume — Last 7 Days</span>
          <span className={styles.source}>{timeSeries.data ? 'live' : ''}</span>
        </div>
        <TimeSeriesChart data={timeSeries.data} loading={timeSeries.loading} />
      </section>

      {/* Lower row */}
      <div className={styles.row3}>
        <section className={styles.card}>
          <div className={styles.cardHeader}><span>Events by Type</span></div>
          <DonutChart data={byType.data} nameKey="type" valueKey="count" loading={byType.loading} />
        </section>

        <section className={styles.card}>
          <div className={styles.cardHeader}><span>Top Pages</span></div>
          <BarChart data={topPages.data} xKey="url" yKey="count" loading={topPages.loading} />
        </section>

        <section className={styles.card}>
          <div className={styles.cardHeader}><span>Device Breakdown</span></div>
          <DonutChart data={devices.data} nameKey="device" valueKey="count" loading={devices.loading} />
        </section>
      </div>
    </div>
  );
}
