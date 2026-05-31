'use client';
import { useEffect, useState, useCallback } from 'react';

interface PaymentReq {
  id: string;
  userId: string;
  user: { name: string; businessName: string; email: string };
  tier: string;
  paymentMethod: string;
  fileName: string | null;
  fileData: string | null;
  status: string;
  reviewNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
}

const STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Payment Pending', color: '#f59e0b' },
  { value: 'APPROVED', label: 'Payment Approved', color: '#4ade80' },
  { value: 'NOT_RECEIVED', label: 'Payment Not Received', color: '#ef4444' },
];

function statusClass(s: string) {
  if (s === 'APPROVED') return 'completed';
  if (s === 'NOT_RECEIVED') return 'cancelled';
  return 'pending';
}

function statusLabel(s: string) {
  return STATUS_OPTIONS.find(o => o.value === s)?.label ?? s;
}

function fmt(iso: string | null) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-PH', { month: 'short', day: 'numeric', year: '2-digit', hour: '2-digit', minute: '2-digit' });
}

export default function AdminPaymentsPage() {
  const [requests, setRequests] = useState<PaymentReq[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(false);

  // Review modal
  const [selected, setSelected] = useState<PaymentReq | null>(null);
  const [newStatus, setNewStatus] = useState('');
  const [reviewNote, setReviewNote] = useState('');
  const [confirmStep, setConfirmStep] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  // Image lightbox
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page) });
    if (statusFilter) params.set('status', statusFilter);
    const res = await fetch(`/api/admin/payments?${params}`);
    const data = await res.json();
    setRequests(data.requests || []);
    setTotal(data.total || 0);
    setPages(data.pages || 1);
    setLoading(false);
  }, [page, statusFilter]);

  useEffect(() => { load(); }, [load]);

  function openReview(r: PaymentReq) {
    setSelected(r);
    setNewStatus(r.status);
    setReviewNote(r.reviewNote || '');
    setConfirmStep(false);
    setSaveMsg('');
  }

  async function handleConfirm() {
    if (!selected) return;
    setSaving(true);
    const res = await fetch('/api/admin/payments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: selected.id, status: newStatus, reviewNote }),
    });
    setSaving(false);
    if (res.ok) {
      setSaveMsg('Saved!');
      load();
      setTimeout(() => { setSelected(null); setSaveMsg(''); setConfirmStep(false); }, 1500);
    } else {
      setSaveMsg('Error saving. Please try again.');
      setConfirmStep(false);
    }
  }

  const pending = requests.filter(r => r.status === 'PENDING').length;

  return (
    <>
      <div className="dash-header">
        <div className="dash-greeting">Payment Requests</div>
        <div className="dash-subline">{total} total · {pending} pending review</div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <select className="form-input" style={{ maxWidth: 200 }} value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      <div className="content-section">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}><div className="spinner" /></div>
        ) : requests.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">💳</div>
            <div className="empty-state-text">No payment requests yet.</div>
          </div>
        ) : (
          <>
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Plan</th>
                  <th>Method</th>
                  <th>Uploaded At</th>
                  <th>Status</th>
                  <th>Reviewed At</th>
                  <th>Proof</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {requests.map(r => (
                  <tr key={r.id}>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: '.83rem' }}>{r.user.name}</div>
                      <div style={{ fontSize: '.7rem', color: 'var(--g4)' }}>{r.user.email}</div>
                    </td>
                    <td><span className={`chip ${r.tier === 'GROWTH' ? 'green' : 'blue'}`}>{r.tier}</span></td>
                    <td style={{ fontSize: '.8rem', color: 'var(--g2)' }}>{r.paymentMethod}</td>
                    <td style={{ fontSize: '.75rem', color: 'var(--g3)' }}>{fmt(r.createdAt)}</td>
                    <td><span className={`status-badge ${statusClass(r.status)}`}>{statusLabel(r.status)}</span></td>
                    <td style={{ fontSize: '.75rem', color: 'var(--g4)' }}>{fmt(r.reviewedAt)}</td>
                    <td>
                      {r.fileData ? (
                        <button
                          className="action-btn ghost"
                          style={{ padding: '.25rem .6rem', fontSize: '.7rem' }}
                          onClick={() => setLightboxSrc(r.fileData)}
                        >
                          🖼 View
                        </button>
                      ) : <span style={{ color: 'var(--g4)', fontSize: '.75rem' }}>—</span>}
                    </td>
                    <td>
                      <button className="action-btn ghost" style={{ padding: '.3rem .7rem', fontSize: '.72rem' }} onClick={() => openReview(r)}>
                        Review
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

      {/* Review Modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => !saving && setSelected(null)}>
          <div className="modal-box" style={{ maxWidth: 500 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Review Payment</div>
              <button className="modal-close" onClick={() => setSelected(null)}>✕</button>
            </div>

            {/* User + details */}
            <div style={{ padding: '.75rem', background: 'rgba(255,255,255,.03)', borderRadius: 'var(--r)', marginBottom: '1rem', fontSize: '.8rem', lineHeight: 1.7 }}>
              <div><strong style={{ color: 'var(--g1)' }}>{selected.user.name}</strong> · {selected.user.businessName}</div>
              <div style={{ color: 'var(--g3)' }}>{selected.user.email}</div>
              <div style={{ marginTop: '.4rem', display: 'flex', gap: '1rem' }}>
                <span><span style={{ color: 'var(--g4)' }}>Plan: </span><span className={`chip ${selected.tier === 'GROWTH' ? 'green' : 'blue'}`}>{selected.tier}</span></span>
                <span><span style={{ color: 'var(--g4)' }}>Method: </span><strong>{selected.paymentMethod}</strong></span>
              </div>
              <div style={{ marginTop: '.25rem', color: 'var(--g4)', fontSize: '.73rem' }}>
                Uploaded: {fmt(selected.createdAt)}
                {selected.reviewedAt && <span> · Last reviewed: {fmt(selected.reviewedAt)}</span>}
              </div>
            </div>

            {/* Payment proof image */}
            {selected.fileData && (
              <div style={{ marginBottom: '1rem', borderRadius: 'var(--r)', overflow: 'hidden', border: '1px solid var(--border)', cursor: 'zoom-in' }} onClick={() => setLightboxSrc(selected.fileData)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={selected.fileData} alt="Payment proof" style={{ width: '100%', maxHeight: 220, objectFit: 'contain', background: 'var(--card)', display: 'block' }} />
                <div style={{ padding: '.4rem .75rem', background: 'var(--card)', fontSize: '.7rem', color: 'var(--g4)', borderTop: '1px solid var(--border)' }}>
                  {selected.fileName || 'payment-proof'} · Click to expand
                </div>
              </div>
            )}

            {!confirmStep ? (
              <>
                <div className="form-group">
                  <label className="form-label">Set Status</label>
                  <select className="form-input" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                    {STATUS_OPTIONS.map(s => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Note to User <span style={{ color: 'var(--g4)', fontWeight: 400 }}>(optional)</span></label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Amount did not match, please re-upload"
                    value={reviewNote}
                    onChange={e => setReviewNote(e.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', gap: '.75rem' }}>
                  <button
                    className="action-btn"
                    style={{ flex: 1, background: newStatus === 'APPROVED' ? 'rgba(74,222,128,.15)' : newStatus === 'NOT_RECEIVED' ? 'rgba(239,68,68,.15)' : undefined }}
                    onClick={() => setConfirmStep(true)}
                    disabled={newStatus === selected.status && !reviewNote}
                  >
                    Continue →
                  </button>
                  <button className="action-btn ghost" onClick={() => setSelected(null)}>Cancel</button>
                </div>
              </>
            ) : (
              <>
                <div style={{ padding: '.9rem', background: 'rgba(255,255,255,.04)', borderRadius: 'var(--r)', marginBottom: '1rem', fontSize: '.82rem', lineHeight: 1.7, border: '1px solid var(--border)' }}>
                  <div style={{ fontWeight: 700, color: 'var(--white)', marginBottom: '.4rem' }}>Confirm Action</div>
                  <div>Set payment status to <strong style={{ color: STATUS_OPTIONS.find(s => s.value === newStatus)?.color }}>{statusLabel(newStatus)}</strong> for <strong>{selected.user.name}</strong>?</div>
                  {reviewNote && <div style={{ marginTop: '.3rem', color: 'var(--g3)' }}>Note: "{reviewNote}"</div>}
                  {newStatus === 'APPROVED' && (
                    <div style={{ marginTop: '.4rem', padding: '.5rem', background: 'rgba(74,222,128,.08)', borderRadius: 'calc(var(--r) / 2)', color: '#4ade80', fontSize: '.77rem' }}>
                      This will activate a 30-day {selected.tier} subscription starting now.
                    </div>
                  )}
                </div>

                {saveMsg && <p style={{ fontSize: '.8rem', color: saveMsg === 'Saved!' ? '#4ade80' : '#ef4444', marginBottom: '.75rem' }}>{saveMsg}</p>}

                <div style={{ display: 'flex', gap: '.75rem' }}>
                  <button className="action-btn" onClick={handleConfirm} disabled={saving}>
                    {saving ? 'Saving...' : 'Confirm'}
                  </button>
                  <button className="action-btn ghost" onClick={() => setConfirmStep(false)} disabled={saving}>← Back</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Image lightbox */}
      {lightboxSrc && (
        <div className="modal-overlay" onClick={() => setLightboxSrc(null)} style={{ zIndex: 200 }}>
          <div style={{ maxWidth: '90vw', maxHeight: '90vh', position: 'relative' }} onClick={e => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={lightboxSrc} alt="Payment proof" style={{ maxWidth: '90vw', maxHeight: '85vh', borderRadius: 'var(--r)', display: 'block' }} />
            <button className="modal-close" style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,.7)' }} onClick={() => setLightboxSrc(null)}>✕</button>
          </div>
        </div>
      )}
    </>
  );
}
