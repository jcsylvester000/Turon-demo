'use client';

/** Pipeline Hub — Dashboard view (ported from renderDashboard()). */

import Link from 'next/link';
import { useHub } from '@/context/HubContext';
import {
  PIPELINES, TIER_LABEL, TIER_LIMIT, TIER_COLORS, TIER_NAMES,
  fileIcon, fmtDate,
} from '@/lib/hub/data';

export default function HubDashboardPage() {
  const { userName, tier, used, library, requests, canAccess, downloadFile } = useHub();

  const limit = TIER_LIMIT[tier];
  const ready = library.length;
  const processing = requests.filter(r => r.status === 'processing').length;
  const accessible = PIPELINES.filter(canAccess).length;
  const recentFiles = [...library].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 4);
  const featured = [PIPELINES[1], PIPELINES[5], PIPELINES[11]];

  return (
    <>
      <div className="dash-hero">
        <h2>Good day, {userName.split(' ')[0]} 👋</h2>
        <p>
          Your {TIER_LABEL[tier]} workspace gives you access to <b style={{ color: 'var(--hub-accent)' }}>{accessible} of 30</b> AI
          pipelines. Request a document and it will be processed and delivered to your library — no prompting required.
        </p>
        <div style={{ marginTop: 18, display: 'flex', gap: 12 }}>
          <Link href="/hub/marketplace" className="btn btn-primary btn-sm">Browse marketplace →</Link>
          {tier !== 'premium' && <Link href="/hub/account" className="btn btn-outline btn-sm">Upgrade plan</Link>}
        </div>
      </div>

      <div className="hub-stat-row">
        <div className="stat-card">
          <div className="hub-sc-label">Requests this month</div>
          <div className="sc-value">{used}{limit === Infinity ? '' : ' / ' + limit}</div>
          <div className="sc-sub">{limit === Infinity ? 'Unlimited on Premium' : Math.max(0, limit - used) + ' remaining'}</div>
        </div>
        <div className="stat-card">
          <div className="hub-sc-label">Documents in library</div>
          <div className="sc-value">{ready}</div>
          <div className="sc-sub">Ready to download</div>
        </div>
        <div className="stat-card">
          <div className="hub-sc-label">In processing queue</div>
          <div className="sc-value">{processing}</div>
          <div className="sc-sub">{processing > 0 ? 'Check the Requests tab' : 'Queue is clear'}</div>
        </div>
        <div className="stat-card">
          <div className="hub-sc-label">Pipelines unlocked</div>
          <div className="sc-value">{accessible}<span style={{ fontSize: 16, color: 'var(--hub-text-dim)' }}>/30</span></div>
          <div className="sc-sub">{TIER_LABEL[tier]} plan</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <h3>Recent deliverables <Link href="/hub/library">View library →</Link></h3>
          {recentFiles.length ? recentFiles.map(f => {
            const [ico, bg] = fileIcon(f.name);
            return (
              <div className="list-row" key={f.id}>
                <div className="lr-icon" style={{ background: bg }}>{ico}</div>
                <div className="lr-body">
                  <div className="lr-title">{f.name}</div>
                  <div className="lr-sub">{f.pipe.n} · {fmtDate(f.date)} · {f.size}</div>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => downloadFile(f.id)}>⬇</button>
              </div>
            );
          }) : (
            <div style={{ color: 'var(--hub-text-dim)', fontSize: 13, padding: '20px 0' }}>
              No documents yet. Request your first pipeline from the marketplace — it will land here when ready.
            </div>
          )}
        </div>
        <div className="panel">
          <h3>Featured pipelines <Link href="/hub/marketplace">See all →</Link></h3>
          {featured.map(p => (
            <div className="list-row" key={p.r}>
              <div className="lr-icon" style={{ background: `linear-gradient(135deg,${TIER_COLORS[p.t][0]},${TIER_COLORS[p.t][1]})` }}>{p.icon}</div>
              <div className="lr-body">
                <div className="lr-title">{p.n}</div>
                <div className="lr-sub">{TIER_NAMES[p.t]} · {p.eta}</div>
              </div>
              <span className={`badge badge-${p.tier}`}>{TIER_LABEL[p.tier]}</span>
            </div>
          ))}
          <div className="tip-box">
            💡 <b style={{ color: 'var(--hub-accent)' }}>Tip:</b> Free-tier pipelines like <i>Buyer Brief → Shortlist</i> and{' '}
            <i>Objection Pre-Emption</i> are the fastest way to feel the workflow.
          </div>
        </div>
      </div>
    </>
  );
}
