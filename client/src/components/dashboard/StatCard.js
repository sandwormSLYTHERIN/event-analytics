import React from 'react';
import styles from './StatCard.module.css';

export default function StatCard({ label, value, sub, accent, loading }) {
  return (
    <div className={`${styles.card} fade-in`} style={accent ? { '--a': accent } : {}}>
      <div className={styles.label}>{label}</div>
      {loading
        ? <div className={styles.skeleton} />
        : <div className={styles.value}>{value ?? '—'}</div>
      }
      {sub && !loading && <div className={styles.sub}>{sub}</div>}
    </div>
  );
}
