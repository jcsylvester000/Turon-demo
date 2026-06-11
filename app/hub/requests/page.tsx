'use client';

/** Pipeline Hub — Request Queue view (ported from renderRequests()). */

import Link from 'next/link';
import { useHub } from '@/context/HubContext';
import { fmtDate } from '@/lib/hub/data';

export default function HubRequestsPage() {
  const { requests, downloadFile } = useHub();

  if (!requests.length) {
    return (
      <div className="lib-empty">
        <div className="big">⏱</div>
        <h3 style={{ marginBottom: 8 }}>No requests yet</h3>
        Submit a pipeline request and track its processing status here.
        <div style={{ marginTop: 18 }}>
          <Link href="/hub/marketplace" className="btn btn-primary">Open marketplace →</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
      <table className="req-table">
        <thead>
          <tr><th>Request</th><th>Pipeline</th><th>Submitted</th><th>Status</th><th>Progress</th><th></th></tr>
        </thead>
        <tbody>
          {requests.map(r => (
            <tr key={r.id}>
              <td style={{ fontWeight: 600, color: 'var(--hub-accent)' }}>{r.id}</td>
              <td>
                <div style={{ display: 'flex', gap: 9, alignItems: 'center' }}>
                  <span style={{ fontSize: 16 }}>{r.pipe.icon}</span> {r.pipe.n}
                </div>
              </td>
              <td style={{ color: 'var(--hub-text-dim)' }}>{fmtDate(r.date)}</td>
              <td>
                {r.status === 'completed'
                  ? <span className="badge badge-green">Completed</span>
                  : <span className="badge badge-basic">Processing</span>}
              </td>
              <td>
                <div className="prog-wrap"><div className="prog-bar" style={{ width: `${r.progress}%` }} /></div>
              </td>
              <td>
                {r.status === 'completed' && r.fileId
                  ? <button className="btn btn-ghost btn-sm" onClick={() => downloadFile(r.fileId!)}>⬇ Download</button>
                  : <span style={{ fontSize: 11.5, color: 'var(--hub-text-dim)' }}>{r.progress}%</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
