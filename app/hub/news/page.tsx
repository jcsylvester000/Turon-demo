'use client';

/** Pipeline Hub — News & Upcoming view (ported from renderNews()). */

import { useHub } from '@/context/HubContext';
import { NEWS, UPCOMING, TIER_LABEL } from '@/lib/hub/data';

export default function HubNewsPage() {
  const { toast } = useHub();

  return (
    <>
      <div className="news-feature">
        <div className="nf-tag">📰 PLATFORM ANNOUNCEMENT · JUN 11, 2026</div>
        <h3>Phase 3 pipelines are now live — the full 30-workflow suite is here</h3>
        <p>
          Portfolio Stress-Tests, Land Value Trajectories, Buy-vs-Lease Analyses and the Closing Velocity Dashboard
          complete the 90-day rollout. Premium members get unlimited access; Basic members can reach 22 of 30 pipelines.
          Every deliverable carries Truth Layer classification and Philippine regulatory framing (RA 9646, BIR zonal, DHSUD).
        </p>
      </div>

      <h3 style={{ fontSize: 16, margin: '26px 0 16px' }}>Latest news</h3>
      <div className="news-grid">
        {NEWS.map(n => (
          <div className="news-card" key={n.title}>
            <div className="nc-date">{n.date} · <span style={{ color: 'var(--hub-accent)' }}>{n.tag}</span></div>
            <h4>{n.title}</h4>
            <p>{n.body}</p>
          </div>
        ))}
      </div>

      <h3 style={{ fontSize: 16, margin: '32px 0 16px' }}>🚀 Upcoming pipelines</h3>
      {UPCOMING.map(u => (
        <div className="upcoming-row" key={u.n}>
          <div className="up-q">{u.q}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 13.5 }}>{u.n}</div>
            <div style={{ fontSize: 12, color: 'var(--hub-text-dim)', marginTop: 2 }}>{u.d}</div>
          </div>
          <span className={`badge badge-${u.tier}`}>{TIER_LABEL[u.tier]}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => toast(`✓ You'll be notified when ${u.n} launches.`)}>
            🔔 Notify me
          </button>
        </div>
      ))}
    </>
  );
}
