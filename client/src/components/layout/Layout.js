import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { healthApi } from '../../api';
import styles from './Layout.module.css';

const NAV = [
  { to: '/dashboard', icon: '▦', label: 'Dashboard' },
  { to: '/analytics', icon: '◈', label: 'Analytics' },
  { to: '/events', icon: '≋', label: 'Events' },
  { to: '/ingest', icon: '⊕', label: 'Ingest' },
];

export default function Layout({ children }) {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    const check = () => healthApi.check()
      .then(res => setHealth(res))
      .catch(() => setHealth(null));
    check();
    const id = setInterval(check, 30000);
    return () => clearInterval(id);
  }, []);

  const mongo = health?.services?.mongodb === 'connected';
  const redis = health?.services?.redis === 'connected';

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <span className={styles.brandIcon}>◉</span>
          <div>
            <div className={styles.brandName}>EventFlow</div>
            <div className={styles.brandSub}>Analytics Engine</div>
          </div>
        </div>

        <nav className={styles.nav}>
          {NAV.map(n => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.active : ''}`
            }>
              <span className={styles.navIcon}>{n.icon}</span>
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.statusPanel}>
          <div className={styles.statusTitle}>System Status</div>
          <StatusDot label="MongoDB" ok={mongo} />
          <StatusDot label="Redis" ok={redis} warn={!redis} />
          {health && (
            <div className={styles.uptime}>
              ↑ {Math.floor(health.uptime / 60)}m uptime
            </div>
          )}
        </div>
      </aside>

      <main className={styles.main}>
        {children}
      </main>
    </div>
  );
}

function StatusDot({ label, ok, warn }) {
  const color = ok ? 'var(--accent)' : warn ? 'var(--warn)' : 'var(--error)';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
      <span style={{
        width: 7, height: 7, borderRadius: '50%',
        background: color,
        boxShadow: ok ? `0 0 6px ${color}` : 'none',
        animation: ok ? 'pulse 2s infinite' : 'none',
      }} />
      <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{label}</span>
    </div>
  );
}
