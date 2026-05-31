'use client';
import { useEffect, useState, useCallback } from 'react';

interface NetRequest {
  id: string;
  userId: string;
  user: { name: string; businessName: string };
  service: string;
  serviceType: string;
  serviceDate: string;
  address: string;
  operators: string[];
  status: string;
  operatorResponseAt: string | null;
  createdAt: string;
}

const NET_STATUSES = ['PENDING', 'OPERATOR_ASSIGNED', 'CONFIRMED', 'CANCELLED'];

function statusClass(s: string) {
  const m: Record<string, string> = { PENDING: 'pending', OPERATOR_ASSIGNED: 'operator-assigned', CONFIRMED: 'confirmed', CANCELLED: 'cancelled' };
  return m[s] || 'pending';
}
function statusLabel(s: string) {
  const m: Record<string, string> = { PENDING: 'Pending', OPERATOR_ASSIGNED: 'Operator Assigned', CONFIRMED: 'Confirmed', CANCELLED: 'Cancelled' };
  return m[s] || s;
}

const SUGGESTED_OPERATORS = [
  'CoolBreeze Services', 'Arctic Air Solutions', 'ProCool Technicians',
  'FreshAir PH', 'IceMaster AC', 'GoDrive Metro Manila', 'FastHub Logistics',
];

export default function AdminNetworkPage() {
  const [requests, setRequests] = useState<NetRequest[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [serviceFilter, setServiceFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [editReq, setEditReq] = useState<NetRequest | null>(null);
  const [editStatus, setEditStatus] = useState('');
  const [editOperators, setEditOperators] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page) });
    if (statusFilter) params.set('status', statusFilter);
    if (serviceFilter) params.set('service', serviceFilter);
    const res = await fetch(`/api/admin/network?${params}`);
    const data = await res.json();
    setRequests(data.requests || []);
    setTotal(data.total || 0);
    setPages(data.pages || 1);
    setLoading(false);
  }, [page, statusFilter, serviceFilter]);

  useEffect(() => { load(); }, [load]);

  function openEdit(r: NetRequest) {
    setEditReq(r);
    setEditStatus(r.status);
    setEditOperators(r.operators || []);
    setSaveMsg('');
  }

  function toggleOp(name: string) {
    setEditOperators(prev => prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]);
  }

  async function save() {
    if (!editReq) return;
    setSaving(true);
    const res = await fetch('/api/admin/network', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: editReq.id, status: editStatus, operators: editOperators }),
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

  return (
    <>
      <div className="dash-header">
        <div className="dash-greeting">Network Requests</div>
        <div className="dash-subline">{total} total requests — ACT Aircon &amp; GoDrive</div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <select className="form-input" style={{ maxWidth: 200 }} value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Statuses</option>
          {NET_STATUSES.map(s => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </select>
        <select className="form-input" style={{ maxWidth: 180 }} value={serviceFilter} onChange={e => { setServiceFilter(e.target.value); setPage(1); }}>
          <option value="">All Services</option>
          <option value="ACT_AIRCON">ACT Aircon</option>
          <option value="GODRIVE">GoDrive</option>
        </select>
      </div>

      <div className="content-section">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}><div className="spinner" /></div>
        ) : requests.length === 0 ? (
          <div className="empty-state"><div className="empty-state-icon">🔗</div><div className="empty-state-text">No network requests found.</div></div>
        ) : (
          <>
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Service</th>
                  <th>Type</th>
                  <th>Date</th>
                  <th>Address</th>
                  <th>Operators</th>
                  <th>Status</th>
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
                    <td>
                      <span className={`chip ${r.service === 'ACT_AIRCON' ? 'blue' : 'green'}`} style={{ fontSize: '.6rem' }}>
                        {r.service === 'ACT_AIRCON' ? '❄️ Aircon' : '🚗 GoDrive'}
                      </span>
                    </td>
                    <td style={{ fontSize: '.8rem' }}>{r.serviceType}</td>
                    <td style={{ fontSize: '.78rem', color: 'var(--g3)' }}>{r.serviceDate}</td>
                    <td style={{ fontSize: '.73rem', color: 'var(--g3)', maxWidth: 160 }}>{r.address}</td>
                    <td style={{ fontSize: '.73rem', color: 'var(--g3)' }}>
                      {r.operators?.length > 0 ? r.operators.slice(0, 2).join(', ') + (r.operators.length > 2 ? ` +${r.operators.length - 2}` : '') : <span style={{ color: 'var(--g4)' }}>None</span>}
                    </td>
                    <td><span className={`status-badge ${statusClass(r.status)}`}>{statusLabel(r.status)}</span></td>
                    <td>
                      <button className="action-btn ghost" style={{ padding: '.3rem .7rem', fontSize: '.72rem' }} onClick={() => openEdit(r)}>
                        Manage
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
          <div className="modal-box" style={{ maxWidth: 500 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Manage Network Request</div>
              <button className="modal-close" onClick={() => setEditReq(null)}>✕</button>
            </div>

            <div style={{ marginBottom: '1rem', padding: '.75rem', background: 'rgba(255,255,255,.03)', borderRadius: 'var(--r)', fontSize: '.78rem', color: 'var(--g3)', lineHeight: 1.65 }}>
              <strong style={{ color: 'var(--g1)' }}>{editReq.user.name}</strong> — {editReq.user.businessName}<br />
              <span className={`chip ${editReq.service === 'ACT_AIRCON' ? 'blue' : 'green'}`} style={{ fontSize: '.6rem', marginTop: '.3rem', display: 'inline-flex' }}>
                {editReq.service === 'ACT_AIRCON' ? 'ACT Aircon' : 'GoDrive'}
              </span>
              {' '}{editReq.serviceType} · {editReq.serviceDate}<br />
              {editReq.address}
            </div>

            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-input" value={editStatus} onChange={e => setEditStatus(e.target.value)}>
                {NET_STATUSES.map(s => <option key={s} value={s}>{statusLabel(s)}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Assigned Operators</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.5rem', marginTop: '.4rem' }}>
                {SUGGESTED_OPERATORS.map(op => (
                  <div
                    key={op}
                    className={`operator-card${editOperators.includes(op) ? ' selected' : ''}`}
                    onClick={() => toggleOp(op)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="op-name" style={{ fontSize: '.76rem' }}>{op}</div>
                  </div>
                ))}
              </div>
              {editOperators.length > 0 && (
                <p style={{ fontSize: '.72rem', color: 'var(--blue-lt)', marginTop: '.5rem' }}>
                  Selected: {editOperators.join(', ')}
                </p>
              )}
            </div>

            {saveMsg && <p style={{ fontSize: '.8rem', color: saveMsg === 'Saved!' ? '#4ade80' : '#ef4444', marginBottom: '.75rem' }}>{saveMsg}</p>}

            <div style={{ display: 'flex', gap: '.75rem' }}>
              <button className="action-btn" onClick={save} disabled={saving}>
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
