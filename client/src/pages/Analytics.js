import React, { useState } from 'react';
import TimeSeriesChart from '../components/charts/TimeSeriesChart';
import DonutChart from '../components/charts/DonutChart';
import BarChart from '../components/charts/BarChart';
import { useTimeSeries, useEventsByType, useTopPages, useDeviceBreakdown } from '../hooks/useAnalytics';
import styles from './Analytics.module.css';

const PRESETS = [
  { label: '24h', hours: 24 },
  { label: '7d', hours: 168 },
  { label: '30d', hours: 720 },
];

export default function Analytics() {
  const [preset, setPreset] = useState(1);
  const [gran, setGran] = useState('hour');

  const endDate = new Date().toISOString();
  const startDate = new Date(Date.now() - PRESETS[preset].hours * 3600 * 1000).toISOString();
  const params = { startDate, endDate };

  const timeSeries = useTimeSeries({ ...params, granularity: gran });
  const byType = useEventsByType(params);
  const topPages = useTopPages({ ...params, limit: 10 });
  const devices = useDeviceBreakdown(params);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Analytics</h1>
        <div className={styles.controls}>
          <div className={styles.presets}>
            {PRESETS.map((p, i) => (
              <button key={i} className={`${styles.btn} ${preset === i ? styles.active : ''}`} onClick={() => setPreset(i)}>
                {p.label}
              </button>
            ))}
          </div>
          <div className={styles.presets}>
            {['hour', 'day'].map(g => (
              <button key={g} className={`${styles.btn} ${gran === g ? styles.active : ''}`} onClick={() => setGran(g)}>
                {g}
              </button>
            ))}
          </div>
        </div>
      </header>

      <section className={styles.card}>
        <div className={styles.cardTitle}>Event Volume</div>
        <TimeSeriesChart data={timeSeries.data} loading={timeSeries.loading} />
      </section>

      <div className={styles.grid2}>
        <section className={styles.card}>
          <div className={styles.cardTitle}>Events by Type</div>
          <DonutChart data={byType.data} nameKey="type" valueKey="count" loading={byType.loading} />
        </section>
        <section className={styles.card}>
          <div className={styles.cardTitle}>Device Breakdown</div>
          <DonutChart data={devices.data} nameKey="device" valueKey="count" loading={devices.loading} />
        </section>
      </div>

      <section className={styles.card}>
        <div className={styles.cardTitle}>Top Pages</div>
        <BarChart data={topPages.data} xKey="url" yKey="count" loading={topPages.loading} />
      </section>
    </div>
  );
}
