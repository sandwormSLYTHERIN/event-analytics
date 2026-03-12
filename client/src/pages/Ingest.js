import React, { useState } from 'react';
import { eventsApi } from '../api';
import toast from 'react-hot-toast';
import styles from './Ingest.module.css';

const SAMPLE_EVENT = {
  type: 'page_view',
  sessionId: 'session_demo_001',
  userId: 'user_42',
  properties: { url: '/demo', referrer: 'https://google.com' },
  device: { type: 'desktop', os: 'macOS', browser: 'Chrome' },
  geo: { country: 'US', city: 'San Francisco' },
};

const EVENT_TYPES = ['page_view', 'click', 'scroll', 'form_submit', 'purchase', 'signup', 'login', 'logout', 'search', 'error', 'custom'];

export default function Ingest() {
  const [rawJson, setRawJson] = useState(JSON.stringify(SAMPLE_EVENT, null, 2));
  const [batchCount, setBatchCount] = useState(100);
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  const handleSingle = async () => {
    setLoading(true);
    try {
      const payload = JSON.parse(rawJson);
      const res = await eventsApi.ingest(payload);
      setLastResult({ type: 'single', ...res });
      toast.success(`Event accepted: ${res.eventId}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBatch = async () => {
    setLoading(true);
    try {
      const types = EVENT_TYPES;
      const events = Array.from({ length: batchCount }, (_, i) => ({
        type: types[i % types.length],
        sessionId: `session_batch_${Math.floor(i / 5)}`,
        userId: `user_${i % 200}`,
        properties: { url: ['/home', '/products', '/checkout', '/blog'][i % 4] },
        device: { type: ['desktop', 'mobile', 'tablet'][i % 3] },
        geo: { country: ['US', 'GB', 'IN', 'DE'][i % 4] },
      }));

      const res = await eventsApi.ingestBatch(events);
      setLastResult({ type: 'batch', ...res });
      toast.success(`Batch: ${res.insertedTotal} / ${res.total} events inserted`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <header>
        <h1 className={styles.title}>Ingest</h1>
        <p className={styles.sub}>Send events via REST API · test single and batch ingestion</p>
      </header>

      <div className={styles.grid}>
        {/* Single event */}
        <section className={styles.card}>
          <div className={styles.cardTitle}>Single Event</div>
          <textarea
            className={styles.editor}
            value={rawJson}
            onChange={e => setRawJson(e.target.value)}
            rows={16}
            spellCheck={false}
          />
          <button className={styles.btn} onClick={handleSingle} disabled={loading}>
            POST /api/events
          </button>
        </section>

        {/* Batch test */}
        <section className={styles.card}>
          <div className={styles.cardTitle}>Bulk Insert Test</div>
          <p className={styles.desc}>
            Generate and ingest synthetic events in a single bulk operation.
            Events are chunked into batches of 500 and inserted with <code>insertMany</code>.
          </p>
          <div className={styles.sliderRow}>
            <label className={styles.label}>Events: <strong>{batchCount.toLocaleString()}</strong></label>
            <input
              type="range"
              min={10}
              max={5000}
              step={10}
              value={batchCount}
              onChange={e => setBatchCount(+e.target.value)}
              className={styles.slider}
            />
          </div>
          <button className={`${styles.btn} ${styles.btn2}`} onClick={handleBatch} disabled={loading}>
            POST /api/events/batch
          </button>

          {lastResult && (
            <div className={styles.result}>
              <div className={styles.resultTitle}>Last Result</div>
              <pre className={styles.pre}>{JSON.stringify(lastResult, null, 2)}</pre>
            </div>
          )}
        </section>
      </div>

      {/* API reference */}
      <section className={styles.card}>
        <div className={styles.cardTitle}>API Reference</div>
        <div className={styles.endpoints}>
          {[
            { method: 'POST', path: '/api/events', desc: 'Ingest a single event (buffered)' },
            { method: 'POST', path: '/api/events/batch', desc: 'Bulk ingest up to 10,000 events' },
            { method: 'GET', path: '/api/events', desc: 'Query events with filters (type, userId, sessionId, date range)' },
            { method: 'GET', path: '/api/analytics/by-type', desc: 'Event counts grouped by type' },
            { method: 'GET', path: '/api/analytics/timeseries', desc: 'Event volume over time (hourly/daily)' },
            { method: 'GET', path: '/api/analytics/top-pages', desc: 'Top URLs by event count' },
            { method: 'GET', path: '/api/analytics/devices', desc: 'Device breakdown' },
            { method: 'GET', path: '/api/analytics/geo', desc: 'Geographic breakdown by country' },
            { method: 'POST', path: '/api/analytics/funnel', desc: 'Multi-step funnel analysis' },
            { method: 'GET', path: '/api/metrics/realtime', desc: 'Real-time stats for last N minutes' },
            { method: 'GET', path: '/api/metrics/daily', desc: 'Daily summary metrics' },
            { method: 'GET', path: '/api/health', desc: 'System health (MongoDB + Redis status)' },
          ].map((ep, i) => (
            <div key={i} className={styles.endpoint}>
              <span className={`${styles.method} ${styles[ep.method]}`}>{ep.method}</span>
              <span className={styles.path}>{ep.path}</span>
              <span className={styles.epDesc}>{ep.desc}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
