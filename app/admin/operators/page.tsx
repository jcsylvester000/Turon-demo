'use client';
import { useEffect, useState, useCallback } from 'react';

interface Operator {
  id: string;
  service: string;
  businessName: string;
  contactNumber: string;
  pointOfContact: string;
  latitude: number;
  longitude: number;
  isActive: boolean;
  createdAt: string;
}

const EMPTY = { businessName: '', contactNumber: '', pointOfContact: '', latitude: '', longitude: '' };

function CoordInput({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  const valid = value === '' || (!isNaN(parseFloat(value)) && isFinite(Number(value)));
  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <input
        type="text"
        inputMode="decimal"
        className="form-input"
        placeholder={placeholder}
        value={value}
        onChange={e => {
          // Allow only digits, minus, decimal point
          const v = e.target.value.replace(/[^0-9.\-]/g, '');
          onChange(v);
        }}
        style={{ borderColor: valid ? undefined : '#ef4444' }}
      />
      {!valid && <span style={{ fontSize: '.7rem', color: '#ef4444' }}>Must be a decimal number</span>}
    </div>
  );
}

export default function AdminOperatorsPage() {
  const [operators, setOperators] = useState<Operator[]>([]);
  const [loading, setLoading] = useState(true);
  const [serviceFilter, setServiceFilter] = useState('ACT_AIRCON');

  // Add form
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ ...EMPTY });
  const [saving, setSaving] = useState(false);
  const [addMsg, setAddMsg] = useState('');

  // Edit modal
  const [editOp, setEditOp] = useState<Operator | null>(null);
  const [editForm, setEditForm] = useState({ ...EMPTY });
  const [editSaving, setEditSaving] = useState(false);
  const [editMsg, setEditMsg] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/operators?service=${serviceFilter}`);
    const data = await res.json();
    setOperators(data.operators || []);
    setLoading(false);
  }, [serviceFilter]);

  useEffect(() => { load(); }, [load]);

  function setF(key: string, val: string) { setForm(f => ({ ...f, [key]: val })); }
  function setEF(key: string, val: string) { setEditForm(f => ({ ...f, [key]: val })); }

  async function handleAdd() {
    const lat = parseFloat(form.latitude);
    const lng = parseFloat(form.longitude);
    if (!form.businessName || !form.contactNumber || !form.pointOfContact || isNaN(lat) || isNaN(lng)) {
      setAddMsg('All fields are required and coordinates must be valid decimals.');
      return;
    }
    setSaving(true); setAddMsg('');
    const res = await fetch('/api/admin/operators', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service: serviceFilter, ...form, latitude: lat, longitude: lng }),
    });
    setSaving(false);
    if (res.ok) {
      setForm({ ...EMPTY });
      setShowAdd(false);
      load();
    } else {
      const d = await res.json();
      setAddMsg(d.error || 'Error saving operator.');
    }
  }

  function openEdit(op: Operator) {
    setEditOp(op);
    setEditForm({ businessName: op.businessName, contactNumber: op.contactNumber, pointOfContact: op.pointOfContact, latitude: String(op.latitude), longitude: String(op.longitude) });
    setEditMsg('');
  }

  async function handleEditSave() {
    if (!editOp) return;
    const lat = parseFloat(editForm.latitude);
    const lng = parseFloat(editForm.longitude);
    if (!editForm.businessName || !editForm.contactNumber || !editForm.pointOfContact || isNaN(lat) || isNaN(lng)) {
      setEditMsg('All fields are required and coordinates must be valid decimals.');
      return;
    }
    setEditSaving(true); setEditMsg('');
    const res = await fetch(`/api/admin/operators/${editOp.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...editForm, latitude: lat, longitude: lng }),
    });
    setEditSaving(false);
    if (res.ok) { setEditOp(null); load(); }
    else setEditMsg('Error saving changes.');
  }

  async function handleToggleActive(op: Operator) {
    await fetch(`/api/admin/operators/${op.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !op.isActive }),
    });
    load();
  }

  async function handleDelete(op: Operator) {
    if (!confirm(`Deactivate "${op.businessName}"? They will no longer appear on the user map.`)) return;
    await fetch(`/api/admin/operators/${op.id}`, { method: 'DELETE' });
    load();
  }

  const active = operators.filter(o => o.isActive);
  const inactive = operators.filter(o => !o.isActive);

  return (
    <>
      <div className="dash-header">
        <div className="dash-greeting">ACT Aircon Operators</div>
        <div className="dash-subline">{active.length} active operators · shown on user booking map</div>
      </div>

      {/* Service tab + Add button */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '.5rem' }}>
          {['ACT_AIRCON', 'GODRIVE'].map(s => (
            <button key={s} className={`action-btn${serviceFilter === s ? '' : ' ghost'}`} style={{ padding: '.35rem .9rem', fontSize: '.78rem' }} onClick={() => setServiceFilter(s)}>
              {s === 'ACT_AIRCON' ? '❄ ACT Aircon' : '🚛 GoDrive'}
            </button>
          ))}
        </div>
        <button className="action-btn" style={{ marginLeft: 'auto' }} onClick={() => { setShowAdd(true); setAddMsg(''); setForm({ ...EMPTY }); }}>
          + Add Operator
        </button>
      </div>

      {/* Operators table */}
      <div className="content-section">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}><div className="spinner" /></div>
        ) : operators.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📍</div>
            <div className="empty-state-text">No operators yet. Add your first one above.</div>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Business Name</th>
                <th>Point of Contact</th>
                <th>Contact Number</th>
                <th>Coordinates</th>
                <th>Status</th>
                <th>Added</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {[...active, ...inactive].map(op => (
                <tr key={op.id} style={{ opacity: op.isActive ? 1 : 0.5 }}>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: '.85rem' }}>{op.businessName}</div>
                  </td>
                  <td style={{ fontSize: '.82rem', color: 'var(--g2)' }}>{op.pointOfContact}</td>
                  <td style={{ fontSize: '.82rem', color: 'var(--g2)', fontFamily: 'var(--fd)' }}>{op.contactNumber}</td>
                  <td style={{ fontSize: '.75rem', color: 'var(--g4)', fontFamily: 'var(--fd)' }}>
                    {op.latitude.toFixed(4)}, {op.longitude.toFixed(4)}
                  </td>
                  <td>
                    <span className={`status-badge ${op.isActive ? 'completed' : 'cancelled'}`}>
                      {op.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ fontSize: '.75rem', color: 'var(--g4)' }}>
                    {new Date(op.createdAt).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: '2-digit' })}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '.4rem' }}>
                      <button className="action-btn ghost" style={{ padding: '.25rem .6rem', fontSize: '.7rem' }} onClick={() => openEdit(op)}>Edit</button>
                      <button className="action-btn ghost" style={{ padding: '.25rem .6rem', fontSize: '.7rem', color: op.isActive ? '#f59e0b' : '#4ade80', borderColor: op.isActive ? 'rgba(245,158,11,.3)' : 'rgba(74,222,128,.3)' }} onClick={() => handleToggleActive(op)}>
                        {op.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={() => !saving && setShowAdd(false)}>
          <div className="modal-box" style={{ maxWidth: 500 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Add {serviceFilter === 'ACT_AIRCON' ? 'ACT Aircon' : 'GoDrive'} Operator</div>
              <button className="modal-close" onClick={() => setShowAdd(false)}>✕</button>
            </div>

            <div className="form-group">
              <label className="form-label">Business Name</label>
              <input type="text" className="form-input" placeholder="e.g. CoolBreeze Services" value={form.businessName} onChange={e => setF('businessName', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Point of Contact <span style={{ color: 'var(--g4)', fontWeight: 400 }}>(person's name)</span></label>
              <input type="text" className="form-input" placeholder="e.g. Juan Dela Cruz" value={form.pointOfContact} onChange={e => setF('pointOfContact', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Contact Number</label>
              <input type="text" className="form-input" placeholder="e.g. 09171234567" value={form.contactNumber} onChange={e => setF('contactNumber', e.target.value)} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <CoordInput label="Longitude" value={form.longitude} onChange={v => setF('longitude', v)} placeholder="e.g. 120.9842" />
              <CoordInput label="Latitude" value={form.latitude} onChange={v => setF('latitude', v)} placeholder="e.g. 14.5995" />
            </div>

            <div style={{ fontSize: '.72rem', color: 'var(--g4)', marginBottom: '1rem', padding: '.5rem .75rem', background: 'rgba(255,255,255,.03)', borderRadius: 'calc(var(--r)/2)' }}>
              💡 Find coordinates at <strong style={{ color: 'var(--blue-lt)' }}>maps.google.com</strong> → right-click location → copy lat/lng
            </div>

            {addMsg && <p style={{ fontSize: '.8rem', color: '#ef4444', marginBottom: '.75rem' }}>{addMsg}</p>}

            <div style={{ display: 'flex', gap: '.75rem' }}>
              <button className="action-btn" onClick={handleAdd} disabled={saving}>
                {saving ? 'Saving...' : 'Add Operator'}
              </button>
              <button className="action-btn ghost" onClick={() => setShowAdd(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editOp && (
        <div className="modal-overlay" onClick={() => !editSaving && setEditOp(null)}>
          <div className="modal-box" style={{ maxWidth: 500 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Edit Operator</div>
              <button className="modal-close" onClick={() => setEditOp(null)}>✕</button>
            </div>

            <div className="form-group">
              <label className="form-label">Business Name</label>
              <input type="text" className="form-input" value={editForm.businessName} onChange={e => setEF('businessName', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Point of Contact</label>
              <input type="text" className="form-input" value={editForm.pointOfContact} onChange={e => setEF('pointOfContact', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Contact Number</label>
              <input type="text" className="form-input" value={editForm.contactNumber} onChange={e => setEF('contactNumber', e.target.value)} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <CoordInput label="Longitude" value={editForm.longitude} onChange={v => setEF('longitude', v)} placeholder="e.g. 120.9842" />
              <CoordInput label="Latitude" value={editForm.latitude} onChange={v => setEF('latitude', v)} placeholder="e.g. 14.5995" />
            </div>

            {editMsg && <p style={{ fontSize: '.8rem', color: '#ef4444', marginBottom: '.75rem' }}>{editMsg}</p>}

            <div style={{ display: 'flex', gap: '.75rem' }}>
              <button className="action-btn" onClick={handleEditSave} disabled={editSaving}>
                {editSaving ? 'Saving...' : 'Save Changes'}
              </button>
              <button className="action-btn ghost" onClick={() => setEditOp(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
