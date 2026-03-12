import React, { useState, useCallback } from 'react';
import { eventsApi } from '../api';
import toast from 'react-hot-toast';
import styles from './Events.module.css';

const EVENT_TYPES = ['', 'page_view', 'click', 'scroll', 'form_submit', 'purchase', 'signup', 'login', 'logout', 'search', 'error', 'custom'];

export default function Events() {
  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [skip, setSkip] = useState(0);
  const [filters, setFilters] = useState({ type: '', userId: '', sessionId: '' });
  const LIMIT = 50;

  const fetchEvents = useCallback(async (s = 0) => {
    setLoading(true);
    try {
      const params = { limit: LIMIT, skip: s };
      if (filters.type) params.type = filters.type;
      if (filters.userId) params.userId = filters.userId;
      if (filters.sessionId) params.sessionId = filters.sessionId;

      const res = await eventsApi.query(params);
      setEvents(res.events);
      setTotal(res.total);
      setSkip(s);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const handleSearch = () => fetchEvents(0);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Events</h1>
        <span className={styles.count}>{total.toLocaleString()} total</span>
      </header>

      <div className={styles.filterBar}>
        <select
          className={styles.select}
          value={filters.type}
          onChange={e => setFilters(f => ({ ...f, type: e.target.value }))}
        >
          {EVENT_TYPES.map(t => <option key={t} value={t}>{t || 'All types'}</option>)}
        </select>
        <input
          className={styles.input}
          placeholder="Filter by userId..."
          value={filters.userId}
          onChange={e => setFilters(f => ({ ...f, userId: e.target.value }))}
        />
        <input
          className={styles.input}
          placeholder="Filter by sessionId..."
          value={filters.sessionId}
          onChange={e => setFilters(f => ({ ...f, sessionId: e.target.value }))}
        />
        <button className={styles.searchBtn} onClick={handleSearch} disabled={loading}>
          {loading ? 'Loading...' : 'Search'}
        </button>
      </div>

      {events.length > 0 ? (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Event ID</th>
                  <th>User</th>
                  <th>Session</th>
                  <th>URL</th>
                  <th>Device</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {events.map(e => (
                  <tr key={e._id}>
                    <td><span className={`${styles.typeBadge} ${styles[e.type?.replace('_', '')] || ''}`}>{e.type}</span></td>
                    <td className={styles.mono}>{e.eventId?.slice(0, 12)}…</td>
                    <td className={styles.mono}>{e.userId || <span className={styles.null}>anon</span>}</td>
                    <td className={styles.mono}>{e.sessionId?.slice(0, 10)}…</td>
                    <td>{e.properties?.url || '—'}</td>
                    <td>{e.device?.type || '—'}</td>
                    <td className={styles.mono}>{new Date(e.timestamp).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.pagination}>
            <button className={styles.pageBtn} disabled={skip === 0} onClick={() => fetchEvents(skip - LIMIT)}>← Prev</button>
            <span className={styles.pageInfo}>{skip + 1}–{Math.min(skip + LIMIT, total)} of {total.toLocaleString()}</span>
            <button className={styles.pageBtn} disabled={skip + LIMIT >= total} onClick={() => fetchEvents(skip + LIMIT)}>Next →</button>
          </div>
        </>
      ) : (
        <div className={styles.empty}>
          {loading ? 'Searching…' : 'Run a search to browse events'}
        </div>
      )}
    </div>
  );
}
