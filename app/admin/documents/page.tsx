'use client';
import { useEffect, useState, useCallback } from 'react';

interface DocRequest {
  id: string;
  userId: string;
  user: { name: string; businessName: string };
  agency: string;
  requestType: string;
  status: string;
  fileName: string | null;
  fileUrl: string | null;
  providedAt: string | null;
  createdAt: string;
}

const STATUS_OPTIONS = ['PENDING', 'PROCESSING', 'COMPLETED'];

function statusClass(s: string) {
  return s.toLowerCase();
}

function statusLabel(s: string) {
  return s.charAt(0) + s.slice(1).toLowerCase();
}

export default function AdminDocumentsPage() {
  const [requests, setRequests] = useState<DocRequest[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [editReq, setEditReq] = useState<DocRequest | null>(null);
  const [editStatus, setEditStatus] = useState('');
  const [editFileName, setEditFileName] = useState('');
  const [editFileData, setEditFileData] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page) });
    if (statusFilter) params.set('status', statusFilter);
    const res = await fetch(`/api/admin/documents?${params}`);
    const data = await res.json();
    setRequests(data.requests || []);
    setTotal(data.total || 0);
    setPages(data.pages || 1);
    setLoading(false);
  }, [page, statusFilter]);

  useEffect(() => { load(); }, [load]);

  function openEdit(r: DocRequest) {
    setEditReq(r);
    setEditStatus(r.status);
    setEditFileName(r.fileName || '');
    setEditFileData('');
    setSaveMsg('');
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      setEditFileData(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  }

  async function saveRequest() {
    if (!editReq) return;
    // Require a file when completing a request
    if (editStatus === 'COMPLETED' && !editFileData && !editReq.fileUrl) {
      setSaveMsg('Please upload a file before marking as Completed.');
      return;
    }
    setSaving(true);
    const body: Record<string, string | null> = {
      id: editReq.id,
      status: editStatus,
      fileName: editFileName || null,
      fileUrl: editFileData || null,
    };
    const res = await fetch('/api/admin/documents', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    setSaving(false);
    if (res.ok) {
      setSaveMsg('Saved!');
      load();
      setTimeout(() => { setEditReq(null); setSaveMsg(''); }, 1200);
    } else {
      setSaveMsg('Error saving.');
    }
  }

  const pendingCount = requests.filter(r => r.status === 'PENDING').length;

  return (
    <>
      <div className="dash-header">
        <div className="dash-greeting">Document Requests</div>
        <div className="dash-subline">{total} total · {pendingCount} pending action</div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <select className="form-input" style={{ maxWidth: 180 }} value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </select>
      </div>

      <div className="content-section">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}><div className="spinner" /></div>
        ) : requests.length === 0 ? (
          <div className="empty-state"><div className="empty-state-icon">📄</div><div className="empty-state-text">No document requests found.</div></div>
        ) : (
          <>
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Agency Tool</th>
                  <th>Document Type</th>
                  <th>Status</th>
                  <th>File</th>
                  <th>Submitted</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {requests.map(r => (
                  <tr key={r.id}>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: '.83rem' }}>{r.user.name}</div>
                      <div style={{ fontSize: '.7rem', color: 'var(--g4)' }}>{r.user.businessName}</div>
                    </td>
                    <td style={{ fontSize: '.78rem', color: 'var(--g2)', maxWidth: 160 }}>{r.agency}</td>
                    <td style={{ fontSize: '.82rem' }}>{r.requestType}</td>
                    <td><span className={`status-badge ${statusClass(r.status)}`}>{statusLabel(r.status)}</span></td>
                    <td style={{ fontSize: '.75rem' }}>
                      {r.fileUrl ? (
                        <a
                          href={r.fileUrl}
                          download={r.fileName || 'document'}
                          style={{ color: 'var(--blue-lt)', textDecoration: 'none' }}
                        >
                          📎 {r.fileName || 'Download'}
                        </a>
                      ) : r.fileName ? (
                        <span style={{ color: 'var(--blue-lt)' }}>📎 {r.fileName}</span>
                      ) : (
                        <span style={{ color: 'var(--g4)' }}>—</span>
                      )}
                    </td>
                    <td style={{ fontSize: '.75rem', color: 'var(--g4)' }}>
                      {new Date(r.createdAt).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: '2-digit' })}
                    </td>
                    <td>
                      <button className="action-btn ghost" style={{ padding: '.3rem .7rem', fontSize: '.72rem' }} onClick={() => openEdit(r)}>
                        {r.status === 'PENDING' ? 'Process' : 'Edit'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="pagination">
              <button className="page-btn" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}>←</button>
              {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                <button key={p} className={`page-btn${p === page ? ' active' : ''}`} onClick={() => setPage(p)}>{p}</button>
              ))}
              <button className="page-btn" onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page >= pages}>→</button>
            </div>
          </>
        )}
      </div>

      {/* Edit Modal */}
      {editReq && (
        <div className="modal-overlay" onClick={() => setEditReq(null)}>
          <div className="modal-box" style={{ maxWidth: 480 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Process Document Request</div>
              <button className="modal-close" onClick={() => setEditReq(null)}>✕</button>
            </div>

            <div style={{ marginBottom: '1rem', padding: '.75rem', background: 'rgba(255,255,255,.03)', borderRadius: 'var(--r)', fontSize: '.78rem', color: 'var(--g3)', lineHeight: 1.65 }}>
              <strong style={{ color: 'var(--g1)' }}>{editReq.user.name}</strong> — {editReq.user.businessName}<br />
              <span style={{ color: 'var(--g2)' }}>{editReq.agency}</span><br />
              {editReq.requestType}
            </div>

            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-input" value={editStatus} onChange={e => setEditStatus(e.target.value)}>
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{statusLabel(s)}</option>)}
              </select>
            </div>

            {editStatus === 'COMPLETED' && (
              <div className="form-group">
                <label className="form-label">Upload Completed Document</label>

                {/* Existing file indicator */}
                {editReq.fileUrl && !editFileData && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', padding: '.55rem .75rem', background: 'rgba(96,165,250,.08)', border: '1px solid rgba(96,165,250,.2)', borderRadius: 'var(--r)', marginBottom: '.5rem', fontSize: '.78rem', color: 'var(--blue-lt)' }}>
                    📎 {editReq.fileName || 'Existing file'} <span style={{ color: 'var(--g4)', fontSize: '.7rem' }}>(replace by uploading a new file)</span>
                  </div>
                )}

                <label style={{
                  display: 'flex', alignItems: 'center', gap: '.75rem',
                  padding: '.65rem 1rem', cursor: 'pointer',
                  background: 'rgba(255,255,255,.04)', border: '1.5px dashed rgba(255,255,255,.15)',
                  borderRadius: 'var(--r)', fontSize: '.8rem', color: 'var(--g3)',
                  transition: 'border-color .2s'
                }}>
                  <span style={{ fontSize: '1.1rem' }}>📤</span>
                  <span>{editFileData ? editFileName : 'Click to choose file (PDF, DOCX, XLSX…)'}</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv"
                    style={{ display: 'none' }}
                    onChange={handleFileChange}
                  />
                </label>

                {editFileData && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', marginTop: '.4rem', fontSize: '.75rem', color: '#4ade80' }}>
                    ✅ <strong>{editFileName}</strong> ready to upload
                  </div>
                )}

                <span style={{ fontSize: '.7rem', color: 'var(--g4)', marginTop: '.35rem', display: 'block' }}>
                  The file will be stored securely and made available for download on the user's dashboard.
                </span>
              </div>
            )}

            {saveMsg && (
              <p style={{ fontSize: '.8rem', color: saveMsg === 'Saved!' ? '#4ade80' : '#ef4444', marginBottom: '.75rem' }}>
                {saveMsg}
              </p>
            )}

            <div style={{ display: 'flex', gap: '.75rem' }}>
              <button className="action-btn" onClick={saveRequest} disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button className="action-btn ghost" onClick={() => setEditReq(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
