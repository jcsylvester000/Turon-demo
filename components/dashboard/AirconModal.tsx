'use client';
import { useState, useEffect, useRef } from 'react';

interface Props {
  onClose: () => void;
}

type Step = 1 | 2 | 3;

interface DbOperator {
  id: string;
  businessName: string;
  contactNumber: string;
  pointOfContact: string;
  latitude: number;
  longitude: number;
}

const SERVICE_TYPES = ['Installation', 'Cleaning', 'Repair', 'Maintenance'];

const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
const MINUTES = ['00', '15', '30', '45'];
const AMPM = ['AM', 'PM'];

export default function AirconModal({ onClose }: Props) {
  const [step, setStep] = useState<Step>(1);
  const [serviceType, setServiceType] = useState('');
  const [serviceDate, setServiceDate] = useState('');
  const [serviceHour, setServiceHour] = useState('08');
  const [serviceMinute, setServiceMinute] = useState('00');
  const [serviceAmPm, setServiceAmPm] = useState('AM');
  const [address, setAddress] = useState('');
  const [operators, setOperators] = useState<DbOperator[]>([]);
  const [opsLoading, setOpsLoading] = useState(false);
  const [selectedOperator, setSelectedOperator] = useState<DbOperator | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const mapRef = useRef<HTMLDivElement>(null);

  const today = new Date().toISOString().split('T')[0];

  // Build a human-readable datetime string
  const serviceDateTimeLabel = serviceDate
    ? `${serviceDate} ${serviceHour}:${serviceMinute} ${serviceAmPm}`
    : '';

  // Fetch operators from DB when reaching step 2
  useEffect(() => {
    if (step !== 2) return;
    setOpsLoading(true);
    fetch('/api/user/operators?service=ACT_AIRCON')
      .then(r => r.json())
      .then(d => { setOperators(d.operators || []); setOpsLoading(false); })
      .catch(() => setOpsLoading(false));
  }, [step]);

  // Leaflet map
  useEffect(() => {
    if (step !== 2 || operators.length === 0) return;
    let map: any;
    let cancelled = false;

    (async () => {
      const L = (await import('leaflet')).default;
      await import('leaflet/dist/leaflet.css');
      if (cancelled || !mapRef.current) return;

      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      const center: [number, number] = operators.length > 0
        ? [operators[0].latitude, operators[0].longitude]
        : [14.5995, 120.9842];

      map = L.map(mapRef.current).setView(center, 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
      }).addTo(map);

      operators.forEach(op => {
        const icon = L.divIcon({
          className: '',
          html: `<div style="width:14px;height:14px;border-radius:50%;background:#22c55e;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.5);"></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });
        const marker = L.marker([op.latitude, op.longitude], { icon }).addTo(map);
        marker.bindPopup(
          `<strong>${op.businessName}</strong><br/>` +
          `Contact: ${op.pointOfContact}<br/>` +
          `📞 ${op.contactNumber}`
        );
        marker.on('click', () => setSelectedOperator(op));
      });
    })();

    return () => { cancelled = true; map?.remove(); };
  }, [step, operators]);

  async function handleSubmit() {
    if (!selectedOperator) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/user/requests/network', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service: 'ACT_AIRCON',
          serviceType,
          serviceDate: serviceDateTimeLabel,
          address,
          operatorId: selectedOperator.id,
          operators: [selectedOperator.businessName],
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Submission failed'); setSubmitting(false); return; }
      setSubmitted(true);
      setTimeout(() => onClose(), 2200);
    } catch {
      setError('Network error. Please try again.');
      setSubmitting(false);
    }
  }

  function handleOverlayClick(e: React.MouseEvent<HTMLDivElement>) {
    if (e.target === e.currentTarget) onClose();
  }

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-box" style={{ maxWidth: 680, width: '100%' }}>
        <div className="modal-header">
          <div className="modal-title">
            {step === 1 && 'Book ACT Aircon Service'}
            {step === 2 && 'Find Nearby Operators'}
            {step === 3 && 'Confirm Booking'}
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Close">&#x2715;</button>
        </div>

        {/* Step indicator */}
        <div style={{ display: 'flex', gap: '.4rem', marginBottom: '1.5rem', alignItems: 'center' }}>
          {([1, 2, 3] as Step[]).map(n => (
            <div key={n} style={{ display: 'flex', alignItems: 'center', gap: '.4rem' }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: step >= n ? 'var(--blue)' : 'rgba(255,255,255,.1)', color: step >= n ? '#fff' : 'var(--g3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.75rem', fontWeight: 700, flexShrink: 0, transition: 'background .2s' }}>{n}</div>
              {n < 3 && <div style={{ width: 32, height: 2, background: step > n ? 'var(--blue)' : 'rgba(255,255,255,.12)', transition: 'background .2s' }} />}
            </div>
          ))}
          <span style={{ fontSize: '.72rem', color: 'var(--g3)', marginLeft: '.5rem' }}>
            {step === 1 && 'Service Details'}
            {step === 2 && 'Select Operator'}
            {step === 3 && 'Review & Confirm'}
          </span>
        </div>

        {/* ── STEP 1 ── */}
        {step === 1 && (
          <>
            <div className="form-group">
              <label className="form-label">Service Type</label>
              <select className="form-input" value={serviceType} onChange={e => setServiceType(e.target.value)}>
                <option value="">Select a service type...</option>
                {SERVICE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Preferred Service Date</label>
              <input type="date" className="form-input" min={today} value={serviceDate} onChange={e => setServiceDate(e.target.value)} />
            </div>

            <div className="form-group">
              <label className="form-label">Preferred Time</label>
              <div style={{ display: 'flex', gap: '.5rem', alignItems: 'center' }}>
                <select className="form-input" style={{ flex: 1 }} value={serviceHour} onChange={e => setServiceHour(e.target.value)}>
                  {HOURS.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
                <span style={{ color: 'var(--g3)', fontWeight: 700, fontSize: '1rem' }}>:</span>
                <select className="form-input" style={{ flex: 1 }} value={serviceMinute} onChange={e => setServiceMinute(e.target.value)}>
                  {MINUTES.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
                <select className="form-input" style={{ flex: 1 }} value={serviceAmPm} onChange={e => setServiceAmPm(e.target.value)}>
                  {AMPM.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
              {serviceDate && (
                <span style={{ fontSize: '.72rem', color: 'var(--blue-lt)', marginTop: '.3rem', display: 'block' }}>
                  📅 {new Date(serviceDate).toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })} at {serviceHour}:{serviceMinute} {serviceAmPm}
                </span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Service Address</label>
              <input type="text" className="form-input" placeholder="Your full address (street, barangay, city)" value={address} onChange={e => setAddress(e.target.value)} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '.75rem', marginTop: '1rem' }}>
              <button className="action-btn ghost" onClick={onClose}>Cancel</button>
              <button className="action-btn" disabled={!serviceType || !serviceDate || !address} onClick={() => setStep(2)}>
                Next — Find Operators →
              </button>
            </div>
          </>
        )}

        {/* ── STEP 2 ── */}
        {step === 2 && (
          <>
            <p style={{ fontSize: '.82rem', color: 'var(--g3)', marginBottom: '.75rem' }}>
              Green pins = available operators. Click a pin or card below to select.
            </p>

            {opsLoading ? (
              <div style={{ textAlign: 'center', padding: '3rem' }}><div className="spinner" /></div>
            ) : operators.length === 0 ? (
              <div className="empty-state" style={{ padding: '2rem 0' }}>
                <div className="empty-state-icon">📍</div>
                <div className="empty-state-text">No operators available in your area yet.<br />Please contact support.</div>
              </div>
            ) : (
              <>
                <div ref={mapRef} style={{ height: 280, borderRadius: 8, marginBottom: '1rem', border: '1px solid var(--border)' }} />

                <div style={{ display: 'flex', flexDirection: 'column', gap: '.5rem', marginBottom: '1.25rem', maxHeight: 220, overflowY: 'auto' }}>
                  {operators.map(op => (
                    <div
                      key={op.id}
                      className={`operator-card${selectedOperator?.id === op.id ? ' selected' : ''}`}
                      onClick={() => setSelectedOperator(op)}
                      style={{ cursor: 'pointer', padding: '.75rem 1rem' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '.6rem' }}>
                          <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#22c55e', flexShrink: 0, marginTop: 3 }} />
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '.85rem', color: 'var(--white)' }}>{op.businessName}</div>
                            <div style={{ fontSize: '.72rem', color: 'var(--g3)', marginTop: '.15rem' }}>
                              Contact: {op.pointOfContact} · 📞 {op.contactNumber}
                            </div>
                          </div>
                        </div>
                        {selectedOperator?.id === op.id && (
                          <span style={{ fontSize: '.7rem', color: '#4ade80', fontWeight: 700, whiteSpace: 'nowrap' }}>✓ Selected</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '.75rem' }}>
              <button className="action-btn ghost" onClick={() => setStep(1)}>&#8592; Back</button>
              <button className="action-btn" disabled={!selectedOperator} onClick={() => setStep(3)}>
                Next — Review →
              </button>
            </div>
          </>
        )}

        {/* ── STEP 3 ── */}
        {step === 3 && (
          <>
            {submitted ? (
              <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '.75rem' }}>✓</div>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--white)', marginBottom: '.5rem' }}>Booking Submitted!</div>
                <p style={{ fontSize: '.85rem', color: 'var(--g2)', lineHeight: 1.7 }}>
                  {selectedOperator?.businessName} will contact you within 24 hours.
                </p>
              </div>
            ) : (
              <>
                <div style={{ background: 'rgba(255,255,255,.04)', border: '1px solid var(--border)', borderRadius: 8, padding: '1rem 1.1rem', marginBottom: '1.25rem' }}>
                  <div style={{ fontSize: '.72rem', fontWeight: 700, color: 'var(--g3)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '.75rem' }}>
                    Booking Summary
                  </div>
                  {[
                    ['Service Type', serviceType],
                    ['Date & Time', serviceDateTimeLabel],
                    ['Address', address],
                    ['Operator', selectedOperator?.businessName ?? '—'],
                    ['Point of Contact', selectedOperator?.pointOfContact ?? '—'],
                    ['Contact Number', selectedOperator?.contactNumber ?? '—'],
                  ].map(([label, value]) => (
                    <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '.45rem 0', borderBottom: '1px solid var(--border)', fontSize: '.83rem' }}>
                      <span style={{ color: 'var(--g3)', fontWeight: 500 }}>{label}</span>
                      <span style={{ color: 'var(--white)', fontWeight: 500, textAlign: 'right', maxWidth: '60%' }}>{value}</span>
                    </div>
                  ))}
                </div>

                {error && <p style={{ color: '#f87171', fontSize: '.82rem', marginBottom: '.75rem' }}>{error}</p>}

                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '.75rem' }}>
                  <button className="action-btn ghost" onClick={() => setStep(2)} disabled={submitting}>&#8592; Back</button>
                  <button className="action-btn" onClick={handleSubmit} disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Confirm Booking →'}
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
