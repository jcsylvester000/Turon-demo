'use client';

/**
 * Pipeline Hub — My Library view (ported from renderLibrary()).
 *
 * INTEGRATION (library hydration): this view renders from in-memory state.
 * In production HubContext hydrates `library` from Postgres (`hub_library`)
 * with Airtable attachment metadata — see context/HubContext.tsx.
 */

import Link from 'next/link';
import { useHub } from '@/context/HubContext';
import { fileIcon, fmtDate } from '@/lib/hub/data';

export default function HubLibraryPage() {
  const { library, downloadFile } = useHub();

  if (!library.length) {
    return (
      <div className="lib-empty">
        <div className="big">📁</div>
        <h3 style={{ marginBottom: 8 }}>Your library is empty</h3>
        Requested documents are delivered here. Browse the marketplace to make your first request.
        <div style={{ marginTop: 18 }}>
          <Link href="/hub/marketplace" className="btn btn-primary">Open marketplace →</Link>
        </div>
      </div>
    );
  }

  const files = [...library].sort((a, b) => b.date.getTime() - a.date.getTime());

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div style={{ color: 'var(--hub-text-dim)', fontSize: 13 }}>
          {files.length} document{files.length > 1 ? 's' : ''} · sorted by newest
        </div>
        <Link href="/hub/marketplace" className="btn btn-primary btn-sm">+ New request</Link>
      </div>
      <div className="file-grid">
        {files.map(f => {
          const [ico, bg] = fileIcon(f.name);
          return (
            <div className="file-card" key={f.id}>
              <div className="fc-head">
                <div className="fc-icon" style={{ background: bg }}>{ico}</div>
                <div>
                  <div className="fc-title">{f.name}</div>
                  <div className="fc-sub">{f.pipe.n}</div>
                </div>
              </div>
              <div className="fc-foot">
                <div style={{ fontSize: 11, color: 'var(--hub-text-dim)' }}>{fmtDate(f.date)} · {f.size}</div>
                <button className="btn btn-ghost btn-sm" onClick={() => downloadFile(f.id)}>⬇ Download</button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
