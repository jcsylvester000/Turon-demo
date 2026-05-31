'use client';
import { useEffect, useState, useCallback } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
  businessName: string;
  industry: string;
  teamSize: string;
  createdAt: string;
  lastActiveAt: string;
  subscription: { tier: string; expiresAt: string | null; paymentProofUrl: string | null } | null;
}

const TIERS = ['FREE', 'STARTER', 'GROWTH'];

export default function AdminUsersPage() {
  const [users, setUsers]           = useState<User[]>([]);
  const [total, setTotal]           = useState(0);
  const [page, setPage]             = useState(1);
  const [pages, setPages]           = useState(1);
  const [search, setSearch]         = useState('');
  const [tierFilter, setTierFilter] = useState('');
  const [loading, setLoading]       = useState(false);

  // Edit modal state
  const [editUser, setEditUser]   = useState<User | null>(null);
  const [editTier, setEditTier]   = useState('');
  const [editExpiry, setEditExpiry] = useState('');
  const [saving, setSaving]       = useState(false);
  const [saveMsg, setSaveMsg]     = useState('');

  // Delete confirmation state
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleteEmail, setDeleteEmail]     = useState('');
  const [deleting, setDeleting]           = useState(false);
  const [deleteErr, setDeleteErr]         = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page) });
    if (search)     params.set('search', search);
    if (tierFilter) params.set('tier', tierFilter);
    const res  = await fetch(`/api/admin/users?${params}`);
    const data = await res.json();
    setUsers(data.users || []);
    setTotal(data.total || 0);
    setPages(data.pages || 1);
    setLoading(false);
  }, [page, search, tierFilter]);

  useEffect(() => { load(); }, [load]);

  function openEdit(u: User) {
    setEditUser(u);
    setEditTier(u.subscription?.tier || 'FREE');
    setEditExpiry(u.subscription?.expiresAt ? u.subscription.expiresAt.split('T')[0] : '');
    setSaveMsg('');
    setDeleteConfirm(false);
    setDeleteEmail('');
    setDeleteErr('');
  }

  function closeEdit() {
    setEditUser(null);
    setDeleteConfirm(false);
    setDeleteEmail('');
    setDeleteErr('');
  }

  async function saveSubscription() {
    if (!editUser) return;
    setSaving(true);
    const res = await fetch('/api/admin/subscriptions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: editUser.id, tier: editTier, expiresAt: editExpiry || null }),
    });
    setSaving(false);
    if (res.ok) {
      setSaveMsg('Saved!');
      load();
      setTimeout(() => { closeEdit(); setSaveMsg(''); }, 1200);
    } else {
      setSaveMsg('Error saving.');
    }
  }

  async function deleteUser() {
    if (!editUser || deleteEmail !== editUser.email) return;
    setDeleting(true);
    setDeleteErr('');
    const res = await fetch(`/api/admin/users/${editUser.id}`, { method: 'DELETE' });
    setDeleting(false);
    if (res.ok) {
      closeEdit();
      load();
    } else {
      const d = await res.json();
      setDeleteErr(d.error || 'Delete failed.');
    }
  }

  return (
    <>
      <div className="dash-header">
        <div className="dash-greeting">Users &amp; Subscriptions</div>
        <div className="dash-subline">{total} registered users</div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <input
          className="form-input" style={{ maxWidth: 280 }}
          placeholder="Search name, email, business..."
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
        />
        <select className="form-input" style={{ maxWidth: 160 }} value={tierFilter} onChange={e => { setTierFilter(e.target.value); setPage(1); }}>
          <option value="">All Plans</option>
          {TIERS.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div className="content-section">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}><div className="spinner" /></div>
        ) : users.length === 0 ? (
          <div className="empty-state"><div className="empty-state-icon">👥</div><div className="empty-state-text">No users found.</div></div>
        ) : (
          <>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th><th>Email</th><th>Business</th><th>Plan</th>
                  <th>Expiry</th><th>Joined</th><th>Last Active</th><th></th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 600 }}>{u.name}</td>
                    <td style={{ fontSize: '.76rem', color: 'var(--g3)' }}>{u.email}</td>
                    <td style={{ fontSize: '.78rem' }}>{u.businessName || '—'}</td>
                    <td>
                      <span className={`tier-badge sm ${(u.subscription?.tier || 'FREE').toLowerCase()}`}>
                        {u.subscription?.tier || 'FREE'}
                      </span>
                    </td>
                    <td style={{ fontSize: '.75rem', color: 'var(--g3)' }}>
                      {u.subscription?.expiresAt
                        ? new Date(u.subscription.expiresAt).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: '2-digit' })
                        : '—'}
                    </td>
                    <td style={{ fontSize: '.75rem', color: 'var(--g4)' }}>
                      {new Date(u.createdAt).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: '2-digit' })}
                    </td>
                    <td style={{ fontSize: '.75rem', color: 'var(--g4)' }}>
                      {new Date(u.lastActiveAt).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}
                    </td>
                    <td>
                      <button className="action-btn ghost" style={{ padding: '.3rem .7rem', fontSize: '.72rem' }} onClick={() => openEdit(u)}>
                        Edit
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
              <span style={{ fontSize: '.72rem', color: 'var(--g4)', marginLeft: '.5rem' }}>{total} total</span>
            </div>
          </>
        )}
      </div>

      {/* ── Edit / Delete Modal ─────────────────────────────────────────── */}
      {editUser && (
        <div className="modal-overlay" onClick={closeEdit}>
          <div className="modal-box" style={{ maxWidth: 460 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Edit User — {editUser.name}</div>
              <button className="modal-close" onClick={closeEdit}>✕</button>
            </div>

            {/* User info */}
            <div style={{ marginBottom: '1rem', padding: '.75rem', background: 'rgba(255,255,255,.03)', borderRadius: 'var(--r)', fontSize: '.78rem', color: 'var(--g3)', lineHeight: 1.7 }}>
              <strong style={{ color: 'var(--g1)' }}>{editUser.email}</strong><br />
              {editUser.businessName && <>{editUser.businessName}<br /></>}
              {editUser.subscription?.paymentProofUrl && (
                <span style={{ color: 'var(--blue-lt)' }}>📎 {editUser.subscription.paymentProofUrl}</span>
              )}
            </div>

            {!deleteConfirm ? (
              <>
                {/* Subscription fields */}
                <div className="form-group">
                  <label className="form-label">Subscription Tier</label>
                  <select className="form-input" value={editTier} onChange={e => setEditTier(e.target.value)}>
                    {TIERS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Expiry Date (blank = no expiry)</label>
                  <input type="date" className="form-input" value={editExpiry} onChange={e => setEditExpiry(e.target.value)} />
                </div>

                {saveMsg && (
                  <p style={{ fontSize: '.8rem', color: saveMsg === 'Saved!' ? '#4ade80' : '#ef4444', marginBottom: '.75rem' }}>
                    {saveMsg}
                  </p>
                )}

                <div style={{ display: 'flex', gap: '.75rem', marginBottom: '1.5rem' }}>
                  <button className="action-btn" onClick={saveSubscription} disabled={saving}>
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button className="action-btn ghost" onClick={closeEdit}>Cancel</button>
                </div>

                {/* Danger zone */}
                <div style={{ borderTop: '1px solid rgba(239,68,68,.25)', paddingTop: '1rem' }}>
                  <div style={{ fontSize: '.68rem', fontWeight: 700, color: '#ef4444', letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: '.5rem' }}>
                    ⚠ Danger Zone
                  </div>
                  <p style={{ fontSize: '.76rem', color: 'var(--g3)', marginBottom: '.75rem', lineHeight: 1.6 }}>
                    Permanently delete this user and all their data — subscriptions, documents, requests, and notifications. This cannot be undone.
                  </p>
                  <button
                    style={{ background: 'transparent', border: '1px solid rgba(239,68,68,.4)', color: '#ef4444', padding: '.4rem 1rem', borderRadius: 'var(--r)', fontSize: '.75rem', fontWeight: 600, cursor: 'pointer', transition: 'all .2s' }}
                    onClick={() => setDeleteConfirm(true)}
                  >
                    Delete User Account
                  </button>
                </div>
              </>
            ) : (
              /* Delete confirmation step */
              <div>
                <div style={{ background: 'rgba(239,68,68,.06)', border: '1px solid rgba(239,68,68,.25)', borderRadius: 'var(--r)', padding: '1rem', marginBottom: '1rem' }}>
                  <p style={{ fontSize: '.8rem', color: '#ef4444', fontWeight: 700, marginBottom: '.4rem' }}>
                    Confirm permanent deletion
                  </p>
                  <p style={{ fontSize: '.76rem', color: 'var(--g2)', lineHeight: 1.65 }}>
                    This will delete <strong style={{ color: 'var(--white)' }}>{editUser.name}</strong>'s account and all associated data. Type their email address to confirm.
                  </p>
                </div>

                <div className="form-group">
                  <label className="form-label">Type <strong style={{ color: 'var(--white)', fontFamily: 'monospace' }}>{editUser.email}</strong> to confirm</label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder={editUser.email}
                    value={deleteEmail}
                    onChange={e => { setDeleteEmail(e.target.value); setDeleteErr(''); }}
                    autoComplete="off"
                  />
                </div>

                {deleteErr && (
                  <p style={{ fontSize: '.78rem', color: '#ef4444', marginBottom: '.75rem' }}>{deleteErr}</p>
                )}

                <div style={{ display: 'flex', gap: '.75rem' }}>
                  <button
                    style={{
                      flex: 2,
                      background: deleteEmail === editUser.email ? '#dc2626' : 'rgba(239,68,68,.15)',
                      color: deleteEmail === editUser.email ? '#fff' : '#ef4444',
                      border: 'none', borderRadius: 'var(--r)', padding: '.6rem 1rem',
                      fontSize: '.78rem', fontWeight: 700, cursor: deleteEmail === editUser.email ? 'pointer' : 'not-allowed',
                      transition: 'all .2s',
                    }}
                    onClick={deleteUser}
                    disabled={deleteEmail !== editUser.email || deleting}
                  >
                    {deleting ? 'Deleting...' : 'Permanently Delete'}
                  </button>
                  <button className="action-btn ghost" style={{ flex: 1 }} onClick={() => { setDeleteConfirm(false); setDeleteEmail(''); setDeleteErr(''); }}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
