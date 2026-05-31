'use client';
import { useEffect, useState } from 'react';

interface QrCode {
  id: string;
  tier: string;
  label: string;
  imageData: string;
  createdAt: string;
}

const TIERS = [
  { value: 'STARTER', label: 'Starter', price: '₱599/mo', color: 'var(--blue-lt)' },
  { value: 'GROWTH', label: 'Growth', price: '₱1,499/mo', color: '#4ade80' },
];

export default function AdminQrCodesPage() {
  const [qrCodes, setQrCodes] = useState<Record<string, QrCode | null>>({ STARTER: null, GROWTH: null });
  const [loading, setLoading] = useState(true);
  const [uploadTier, setUploadTier] = useState<string | null>(null);
  const [uploadLabel, setUploadLabel] = useState('');
  const [uploadData, setUploadData] = useState('');
  const [uploadFileName, setUploadFileName] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  async function load() {
    setLoading(true);
    const res = await fetch('/api/admin/qr-codes');
    const data = await res.json();
    const map: Record<string, QrCode | null> = { STARTER: null, GROWTH: null };
    for (const qr of (data.qrCodes || [])) {
      if (!map[qr.tier]) map[qr.tier] = qr;
    }
    setQrCodes(map);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadFileName(file.name);
    const reader = new FileReader();
    reader.onload = ev => setUploadData(ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  async function handleUpload() {
    if (!uploadTier || !uploadLabel.trim() || !uploadData) {
      setMsg('Please fill in the label and choose an image.');
      return;
    }
    setSaving(true);
    setMsg('');
    const res = await fetch('/api/admin/qr-codes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tier: uploadTier, label: uploadLabel.trim(), imageData: uploadData }),
    });
    setSaving(false);
    if (res.ok) {
      setMsg('QR code saved!');
      setUploadTier(null);
      setUploadLabel('');
      setUploadData('');
      setUploadFileName('');
      load();
      setTimeout(() => setMsg(''), 3000);
    } else {
      setMsg('Error saving. Please try again.');
    }
  }

  async function handleRemove(tier: string) {
    const qr = qrCodes[tier];
    if (!qr) return;
    if (!confirm(`Remove the active ${tier} QR code? Users will not see a QR until a new one is uploaded.`)) return;
    await fetch('/api/admin/qr-codes', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: qr.id }),
    });
    load();
  }

  return (
    <>
      <div className="dash-header">
        <div className="dash-greeting">Payment QR Codes</div>
        <div className="dash-subline">Manage QR codes shown to users on the upgrade page — one active QR per plan tier</div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}><div className="spinner" /></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          {TIERS.map(tier => {
            const qr = qrCodes[tier.value];
            return (
              <div key={tier.value} className="content-section" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem', marginBottom: '1.25rem' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: tier.color }} />
                  <div>
                    <div style={{ fontWeight: 700, color: tier.color, fontSize: '.95rem' }}>{tier.label} Plan</div>
                    <div style={{ fontSize: '.75rem', color: 'var(--g4)' }}>{tier.price}</div>
                  </div>
                </div>

                {qr ? (
                  <>
                    <div style={{ background: 'var(--black)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: '1.25rem', textAlign: 'center', marginBottom: '1rem' }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={qr.imageData} alt={`${tier.label} QR`} style={{ maxWidth: 200, maxHeight: 200, borderRadius: 8, display: 'block', margin: '0 auto' }} />
                    </div>
                    <div style={{ fontSize: '.78rem', color: 'var(--g3)', marginBottom: '.25rem' }}>
                      <strong style={{ color: 'var(--g1)' }}>{qr.label}</strong>
                    </div>
                    <div style={{ fontSize: '.72rem', color: 'var(--g4)', marginBottom: '1rem' }}>
                      Uploaded {new Date(qr.createdAt).toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </div>
                    <div style={{ display: 'flex', gap: '.5rem' }}>
                      <button className="action-btn ghost" style={{ flex: 1, fontSize: '.75rem' }} onClick={() => { setUploadTier(tier.value); setUploadLabel(qr.label); }}>
                        Replace
                      </button>
                      <button className="action-btn ghost" style={{ fontSize: '.75rem', color: '#ef4444', borderColor: 'rgba(239,68,68,.3)' }} onClick={() => handleRemove(tier.value)}>
                        Remove
                      </button>
                    </div>
                  </>
                ) : (
                  <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '.5rem' }}>📷</div>
                    <div style={{ fontSize: '.8rem', color: 'var(--g4)', marginBottom: '1rem' }}>No QR code uploaded yet</div>
                    <button className="action-btn" onClick={() => setUploadTier(tier.value)}>Upload QR Code</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {msg && (
        <div style={{ padding: '.75rem 1rem', background: msg.includes('saved') ? 'rgba(74,222,128,.1)' : 'rgba(239,68,68,.1)', borderRadius: 'var(--r)', fontSize: '.82rem', color: msg.includes('saved') ? '#4ade80' : '#ef4444', marginBottom: '1rem' }}>
          {msg}
        </div>
      )}

      {/* Upload Modal */}
      {uploadTier && (
        <div className="modal-overlay" onClick={() => !saving && setUploadTier(null)}>
          <div className="modal-box" style={{ maxWidth: 440 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Upload {uploadTier} QR Code</div>
              <button className="modal-close" onClick={() => setUploadTier(null)}>✕</button>
            </div>

            <div className="form-group">
              <label className="form-label">Label <span style={{ color: 'var(--g4)', fontWeight: 400 }}>(e.g. "GCash — Starter Account")</span></label>
              <input type="text" className="form-input" placeholder="GCash — Starter Account" value={uploadLabel} onChange={e => setUploadLabel(e.target.value)} />
            </div>

            <div className="form-group">
              <label className="form-label">QR Code Image</label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '.75rem', padding: '.7rem 1rem', cursor: 'pointer', background: 'rgba(255,255,255,.04)', border: '1.5px dashed rgba(255,255,255,.15)', borderRadius: 'var(--r)', fontSize: '.8rem', color: 'var(--g3)' }}>
                <span style={{ fontSize: '1.1rem' }}>📤</span>
                <span>{uploadData ? uploadFileName : 'Click to choose QR image (PNG, JPG)'}</span>
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileChange} />
              </label>
            </div>

            {uploadData && (
              <div style={{ textAlign: 'center', marginBottom: '1rem', border: '1px solid var(--border)', borderRadius: 'var(--r)', overflow: 'hidden', padding: '1rem', background: 'var(--black)' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={uploadData} alt="QR preview" style={{ maxWidth: 160, maxHeight: 160, display: 'block', margin: '0 auto' }} />
              </div>
            )}

            <div style={{ display: 'flex', gap: '.75rem' }}>
              <button className="action-btn" onClick={handleUpload} disabled={saving || !uploadData || !uploadLabel.trim()}>
                {saving ? 'Saving...' : 'Save QR Code'}
              </button>
              <button className="action-btn ghost" onClick={() => setUploadTier(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
