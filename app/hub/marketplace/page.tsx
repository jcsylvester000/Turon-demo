'use client';

/** Pipeline Hub — Marketplace view (ported from renderMarketplace()). */

import { useState } from 'react';
import { useHub } from '@/context/HubContext';
import {
  PIPELINES, TIER_COLORS, TIER_NAMES, TIER_LABEL,
  type Pipeline, type HubTier, type TierGroup,
} from '@/lib/hub/data';
import { useRequestFlow } from '@/components/hub/useRequestFlow';
import Link from 'next/link';

type Filter = 'all' | HubTier | TierGroup;

const FILTERS: Filter[] = ['all', 'free', 'basic', 'premium', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6'];

function filterLabel(f: Filter): string {
  if (f === 'all') return 'All';
  if (f === 'free' || f === 'basic' || f === 'premium') return TIER_LABEL[f];
  return TIER_NAMES[f];
}

export default function HubMarketplacePage() {
  const { canAccess } = useHub();
  const { openRequest, modal } = useRequestFlow();
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');

  const pipes = PIPELINES.filter(p => {
    if (filter !== 'all') {
      if (['free', 'basic', 'premium'].includes(filter) && p.tier !== filter) return false;
      if (filter.startsWith('T') && p.t !== filter) return false;
    }
    if (search && !(p.n + ' ' + p.d).toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const featured = PIPELINES[1]; // Silent Deal Killer Detection

  return (
    <>
      <div className="mk-banner">
        <div className="mk-banner-body">
          <div className="mk-banner-tag">⚡ FEATURED · TIER 1 CRITICAL</div>
          <h3>{featured.n}</h3>
          <p>
            31% of buyer complaints involve title defects discovered after reservation. Run the pre-screening pipeline
            before your buyer falls in love with the property — title, zoning, flood and encumbrance flags in one report.
          </p>
          <div style={{ marginTop: 14 }}>
            <button className="btn btn-primary btn-sm" onClick={() => openRequest(featured)}>Request this pipeline →</button>
          </div>
        </div>
        <div className="mk-banner-art">🚨</div>
      </div>

      <div className="mk-toolbar">
        <input placeholder="Search 30 pipelines…" value={search} onChange={e => setSearch(e.target.value)} />
        {FILTERS.map(f => (
          <button key={f} className={`hub-chip${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
            {filterLabel(f)}
          </button>
        ))}
      </div>

      <div className="pipe-grid">
        {pipes.map(p => (
          <PipeCard key={p.r} pipeline={p} locked={!canAccess(p)} onRequest={() => openRequest(p)} />
        ))}
      </div>
      {pipes.length === 0 && (
        <div className="lib-empty">
          <div className="big">🔍</div>
          No pipelines match your search. Try a different keyword or clear the filters.
        </div>
      )}

      {modal}
    </>
  );
}

function PipeCard({ pipeline: p, locked, onRequest }: { pipeline: Pipeline; locked: boolean; onRequest: () => void }) {
  const [c1, c2] = TIER_COLORS[p.t];
  return (
    <div className="pipe-card">
      <div className="pipe-head" style={{ background: `linear-gradient(125deg,${c1},${c2})` }}>
        <div className="ph-icon">{p.icon}</div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, opacity: .85 }}>{TIER_NAMES[p.t].toUpperCase()}</div>
        </div>
        <div className="ph-rank">#{p.r}</div>
      </div>
      <div className="pipe-body">
        <div className="pipe-title">{p.n}</div>
        <div className="pipe-desc">{p.d}</div>
        <div className="pipe-meta">
          <span className={`badge badge-${p.tier}`}>{TIER_LABEL[p.tier]}</span>
          <span className="badge badge-dim">⏱ {p.eta}</span>
          <span className="badge badge-dim">{p.out.split('.').pop()?.toUpperCase()}</span>
        </div>
        <div className="pipe-foot">
          {locked ? (
            <>
              <span className="lock-note">🔒 Requires {TIER_LABEL[p.tier]}</span>
              <Link href="/hub/account" className="btn btn-outline btn-sm">Upgrade</Link>
            </>
          ) : (
            <>
              <span className="pipe-cost">1 request</span>
              <button className="btn btn-primary btn-sm" onClick={onRequest}>Request</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
