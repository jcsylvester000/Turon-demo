'use client';
import { useEffect, useState, useCallback } from 'react';

interface AuditLog {
  id: string;
  userId: string | null;
  userName: string;
  action: string;
  category: string;
  detail: string;
  ip: string;
  createdAt: string;
}

const CATEGORIES = ['AUTH', 'SUBSCRIPTION', 'DOCUMENT', 'NETWORK', 'ADMIN'];

const CATEGORY_COLORS: Record<string, string> = {
  AUTH: 'blue', SUBSCRIPTION: 'green', DOCUMENT: 'purple', NETWORK: 'yellow', ADMIN: 'red',
};

function fmtDate(d: string) {
  return new Date(d).toLocaleString('en-PH', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true });
}

export default function AdminAuditPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page) });
    if (category) params.set('category', category);
    if (search) params.set('search', search);
    const res = await fetch(`/api/admin/audit?${params}`);
    const data = await res.json();
    setLogs(data.logs || []);
    setTotal(data.total || 0);
    setPages(data.pages || 1);
    setLoading(false);
  }, [page, category, search]);

  useEffect(() => { load(); }, [load]);

  return (
    <>
      <div className="dash-header">
        <div className="dash-greeting">Audit Log</div>
        <div className="dash-subline">{total} total entries — platform activity history</div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <input
          className="form-input"
          style={{ maxWidth: 280 }}
          placeholder="Search user, action, detail..."
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
        />
        <select className="form-input" style={{ maxWidth: 180 }} value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="content-section">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}><div className="spinner" /></div>
        ) : logs.length === 0 ? (
          <div className="empty-state"><div className="empty-state-icon">🔍</div><div className="empty-state-text">No audit logs found.</div></div>
        ) : (
          <>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>User</th>
                  <th>Category</th>
                  <th>Action</th>
                  <th>Detail</th>
                  <th>IP</th>
                </tr>
              </thead>
              <tbody>
                {logs.map(log => (
                  <tr key={log.id}>
                    <td style={{ fontSize: '.72rem', color: 'var(--g4)', whiteSpace: 'nowrap' }}>{fmtDate(log.createdAt)}</td>
                    <td style={{ fontSize: '.8rem', fontWeight: 500 }}>{log.userName}</td>
                    <td>
                      <span className={`chip ${CATEGORY_COLORS[log.category] || 'gray'}`} style={{ fontSize: '.6rem' }}>
                        {log.category}
                      </span>
                    </td>
                    <td style={{ fontSize: '.8rem' }}>{log.action}</td>
                    <td style={{ fontSize: '.75rem', color: 'var(--g3)', maxWidth: 220 }}>{log.detail}</td>
                    <td style={{ fontSize: '.7rem', color: 'var(--g4)', fontFamily: 'var(--fd)' }}>{log.ip}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="pagination">
              <button className="page-btn" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}>←</button>
              {Array.from({ length: Math.min(pages, 7) }, (_, i) => i + 1).map(p => (
                <button key={p} className={`page-btn${p === page ? ' active' : ''}`} onClick={() => setPage(p)}>{p}</button>
              ))}
              <button className="page-btn" onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page >= pages}>→</button>
              <span style={{ fontSize: '.72rem', color: 'var(--g4)', marginLeft: '.5rem' }}>{total} entries</span>
            </div>
          </>
        )}
      </div>
    </>
  );
}
