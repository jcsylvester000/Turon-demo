'use client';
import { useEffect, useRef, useState } from 'react';
import { useProfile } from '@/context/ProfileContext';

const PLANS = [
  {
    tier: 'FREE',
    name: 'Free',
    price: '₱0',
    period: '/mo',
    desc: 'Get started at no cost',
    color: 'var(--g3)',
    features: [
      { text: 'ACT Aircon service requests', included: true },
      { text: 'GoDrive logistics requests', included: true },
      { text: 'Partner network access', included: true },
      { text: 'AI Agency tools', included: false },
      { text: 'Document requests', included: false },
      { text: 'Priority support', included: false },
    ],
  },
  {
    tier: 'STARTER',
    name: 'Starter',
    price: '₱599',
    period: '/mo',
    desc: 'For growing businesses',
    color: 'var(--blue-lt)',
    highlight: true,
    features: [
      { text: 'ACT Aircon service requests', included: true },
      { text: 'GoDrive logistics requests', included: true },
      { text: 'Partner network access', included: true },
      { text: '1 AI Agency tool request / month', included: true },
      { text: 'Priority support', included: true },
      { text: 'Unlimited AI requests', included: false },
    ],
  },
  {
    tier: 'GROWTH',
    name: 'Growth',
    price: '₱1,499',
    period: '/mo',
    desc: 'For ambitious teams',
    color: '#4ade80',
    features: [
      { text: 'ACT Aircon service requests', included: true },
      { text: 'GoDrive logistics requests', included: true },
      { text: 'All Services Networks', included: true },
      { text: '2 AI Agency tool requests / month', included: true },
      { text: 'Property Matchmaking access', included: true },
      { text: 'Dedicated support + analytics', included: true },
    ],
  },
];

const PAYMENT_METHODS = ['GCash', 'Maya', 'BPI', 'BDO', 'UnionBank', 'Bank Transfer', 'Other'];

interface PaymentRecord {
  id: string;
  tier: string;
  paymentMethod: string;
  status: string;
  reviewNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
}

interface QrCode {
  id: string;
  tier: string;
  label: string;
  imageData: string;
}

type Plan = typeof PLANS[number];

export default function UpgradePage() {
  const { tier: currentTier, expiresAt: expiry } = useProfile();

  const [modalPlan, setModalPlan] = useState<Plan | null>(null);
  const [step, setStep] = useState<1 | 2>(1);
  const [paymentMethod, setPaymentMethod] = useState('GCash');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [history, setHistory] = useState<PaymentRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyKey, setHistoryKey] = useState(0);
  const [qrCode, setQrCode] = useState<QrCode | null>(null);
  const [qrLoading, setQrLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setHistoryLoading(true);
    fetch('/api/user/payment-request')
      .then(r => r.json())
      .then(d => { setHistory(d.paymentRequests || []); setHistoryLoading(false); })
      .catch(() => setHistoryLoading(false));
  }, [historyKey]);

  // Fetch QR code whenever plan changes
  useEffect(() => {
    if (!modalPlan || modalPlan.tier === 'FREE') return;
    setQrLoading(true);
    fetch(`/api/user/payment-request/qr?tier=${modalPlan.tier}`)
      .then(r => r.json())
      .then(d => { setQrCode(d.qrCode || null); setQrLoading(false); })
      .catch(() => setQrLoading(false));
  }, [modalPlan]);

  function openModal(plan: Plan) {
    setModalPlan(plan);
    setStep(1);
    setPaymentMethod('GCash');
    setFile(null);
    setPreview(null);
    setSubmitError('');
    setSubmitted(false);
    setQrCode(null);
  }

  function closeModal() {
    setModalPlan(null);
    setFile(null);
    setPreview(null);
    setSubmitError('');
    if (submitted) setHistoryKey(k => k + 1);
    setSubmitted(false);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] || null;
    setFile(f);
    if (f) {
      const reader = new FileReader();
      reader.onload = ev => setPreview(ev.target?.result as string);
      reader.readAsDataURL(f);
    } else {
      setPreview(null);
    }
  }

  async function handleSubmit() {
    if (!file || !modalPlan) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      const fd = new FormData();
      fd.append('tier', modalPlan.tier);
      fd.append('file', file);
      fd.append('paymentMethod', paymentMethod);
      const res = await fetch('/api/user/payment-request', { method: 'POST', body: fd });
      if (!res.ok) {
        const d = await res.json();
        setSubmitError(d.error || 'Submission failed. Please try again.');
        return;
      }
      setSubmitted(true);
    } catch {
      setSubmitError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function statusBadgeClass(status: string) {
    if (status === 'APPROVED') return 'status-badge completed';
    if (status === 'NOT_RECEIVED') return 'status-badge cancelled';
    return 'status-badge pending';
  }

  function statusLabel(status: string) {
    if (status === 'APPROVED') return 'Approved';
    if (status === 'NOT_RECEIVED') return 'Not Received';
    return 'Pending';
  }

  // Countdown timer display
  function expiryDisplay() {
    if (!expiry) return null;
    const now = Date.now();
    const exp = new Date(expiry).getTime();
    const diffMs = exp - now;
    if (diffMs <= 0) return null;
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const isUrgent = days < 3;
    return (
      <span style={{ marginLeft: '1rem', padding: '.25rem .65rem', background: isUrgent ? 'rgba(239,68,68,.12)' : 'rgba(255,255,255,.06)', border: `1px solid ${isUrgent ? 'rgba(239,68,68,.3)' : 'var(--border)'}`, borderRadius: 20, fontSize: '.75rem', color: isUrgent ? '#ef4444' : 'var(--g3)', fontFamily: 'var(--fd)' }}>
        {isUrgent ? '⚠ ' : ''}Expires in {days}d {hours}h
      </span>
    );
  }

  return (
    <>
      <div className="dash-header">
        <div className="dash-greeting">Upgrade Your Plan</div>
        <div className="dash-subline" style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '.25rem' }}>
          <span>Current plan: <span className={`tier-badge sm ${currentTier.toLowerCase()}`}>{currentTier}</span></span>
          {expiryDisplay()}
          {expiry && (
            <span style={{ fontSize: '.78rem', color: 'var(--g4)' }}>
              · Expires {new Date(expiry).toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
          )}
        </div>
      </div>

      {/* Plan cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {PLANS.map(plan => {
          const isCurrent = plan.tier === currentTier;
          return (
            <div key={plan.tier} className={`plan-card${plan.highlight ? ' highlighted' : ''}`} style={{ position: 'relative' }}>
              {plan.highlight && !isCurrent && <div className="plan-badge">Most Popular</div>}
              {isCurrent && <div className="plan-badge" style={{ background: '#4ade80', color: '#000' }}>Current Plan</div>}
              <div className="plan-name" style={{ color: plan.color }}>{plan.name}</div>
              <div className="plan-price">{plan.price}<span>{plan.period}</span></div>
              <p style={{ fontSize: '.8rem', color: 'var(--g3)', margin: '.4rem 0 1rem' }}>{plan.desc}</p>
              <ul className="plan-features">
                {plan.features.map(f => (
                  <li key={f.text} className={f.included ? '' : 'locked'}>{f.text}</li>
                ))}
              </ul>
              {isCurrent ? (
                <div style={{ marginTop: '1rem', padding: '.75rem', background: 'rgba(74,222,128,.07)', border: '1px solid rgba(74,222,128,.2)', borderRadius: 'var(--r)', textAlign: 'center' }}>
                  <span style={{ fontSize: '.78rem', color: '#4ade80', fontWeight: 600 }}>✓ Active Plan</span>
                </div>
              ) : plan.tier !== 'FREE' ? (
                <button className="action-btn" style={{ marginTop: '1rem', width: '100%' }} onClick={() => openModal(plan)}>
                  {currentTier !== 'FREE' ? 'Renew / Change Plan' : `Upgrade to ${plan.name}`}
                </button>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Payment History */}
      <div className="content-section" style={{ marginBottom: '2rem' }}>
        <div className="section-title" style={{ marginBottom: '1rem' }}>Payment History</div>
        {historyLoading ? (
          <div style={{ textAlign: 'center', padding: '1.5rem' }}><div className="spinner" /></div>
        ) : history.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">💳</div>
            <div className="empty-state-text">No payment requests yet.</div>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr><th>Date</th><th>Plan</th><th>Method</th><th>Status</th><th>Reviewed</th><th>Note</th></tr>
            </thead>
            <tbody>
              {history.map(r => (
                <tr key={r.id}>
                  <td style={{ fontSize: '.78rem' }}>{new Date(r.createdAt).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                  <td><span className={`chip ${r.tier === 'GROWTH' ? 'green' : 'blue'}`}>{r.tier}</span></td>
                  <td style={{ fontSize: '.78rem', color: 'var(--g3)' }}>{r.paymentMethod}</td>
                  <td><span className={statusBadgeClass(r.status)}>{statusLabel(r.status)}</span></td>
                  <td style={{ fontSize: '.75rem', color: 'var(--g4)' }}>
                    {r.reviewedAt ? new Date(r.reviewedAt).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' }) : '—'}
                  </td>
                  <td style={{ fontSize: '.78rem', color: 'var(--g3)' }}>{r.reviewNote || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* FAQ */}
      <div className="content-section">
        <div className="section-title" style={{ marginBottom: '1rem' }}>Frequently Asked Questions</div>
        {[
          { q: 'How do I pay?', a: 'Send the exact monthly amount via your preferred payment method (GCash, Maya, bank transfer, etc.), screenshot the confirmation, then upload it.' },
          { q: 'When does my plan activate?', a: "Plans activate within 24 hours after we verify your payment. You'll get a notification when it's confirmed." },
          { q: 'How long does a subscription last?', a: "Each payment gives you 30 days of access. You'll receive a reminder 3 days before it expires." },
          { q: 'Can I downgrade?', a: "Yes. Contact us at billing@turon.ph and we'll process the downgrade." },
        ].map(faq => (
          <div key={faq.q} style={{ padding: '.85rem 0', borderBottom: '1px solid var(--border)' }}>
            <div style={{ fontSize: '.84rem', fontWeight: 600, color: 'var(--white)', marginBottom: '.3rem' }}>{faq.q}</div>
            <div style={{ fontSize: '.8rem', color: 'var(--g3)', lineHeight: 1.65 }}>{faq.a}</div>
          </div>
        ))}
      </div>

      {/* Payment Modal */}
      {modalPlan && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-box" style={{ maxWidth: 480 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                {currentTier !== 'FREE' ? `Renew ${modalPlan.name} Plan` : `Upgrade to ${modalPlan.name}`}
              </div>
              <button className="modal-close" onClick={closeModal}>✕</button>
            </div>

            {submitted ? (
              <div style={{ padding: '2rem', textAlign: 'center' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>✅</div>
                <div style={{ fontWeight: 700, color: 'var(--white)', marginBottom: '.5rem', fontSize: '1rem' }}>Payment Proof Submitted!</div>
                <div style={{ fontSize: '.82rem', color: 'var(--g3)', lineHeight: 1.65 }}>
                  {"We'll verify your "}
                  {paymentMethod}
                  {" payment and activate your "}
                  {modalPlan.name}
                  {" plan within 24 hours. You'll receive a notification once it's active."}
                </div>
                <button className="action-btn" style={{ marginTop: '1.5rem' }} onClick={closeModal}>Close</button>
              </div>
            ) : (
              <div style={{ padding: '1.25rem' }}>
                {/* Step bar */}
                <div style={{ display: 'flex', gap: '.5rem', marginBottom: '1.25rem' }}>
                  {([1, 2] as const).map(n => (
                    <div key={n} style={{ flex: 1, height: 3, borderRadius: 2, background: step >= n ? 'var(--blue-lt)' : 'var(--border)', transition: 'background .2s' }} />
                  ))}
                </div>

                {step === 1 && (
                  <>
                    <div style={{ fontSize: '.72rem', fontWeight: 700, color: 'var(--blue-lt)', letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: '.75rem' }}>
                      Step 1 — Send Payment
                    </div>

                    <div className="form-group">
                      <label className="form-label">Payment Method</label>
                      <select className="form-input" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                        {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
                      </select>
                    </div>

                    {/* QR Code display */}
                    <div style={{ background: 'var(--card)', border: '2px dashed var(--border)', borderRadius: 'var(--r)', padding: '1.5rem', textAlign: 'center', marginBottom: '1rem' }}>
                      {qrLoading ? (
                        <div><div className="spinner" style={{ margin: '0 auto 1rem' }} /><div style={{ fontSize: '.78rem', color: 'var(--g4)' }}>Loading QR…</div></div>
                      ) : qrCode ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={qrCode.imageData} alt="Payment QR" style={{ maxWidth: 200, maxHeight: 200, borderRadius: 8, display: 'block', margin: '0 auto .75rem' }} />
                          <div style={{ fontSize: '.8rem', fontWeight: 600, color: 'var(--white)' }}>{qrCode.label}</div>
                          <div style={{ fontSize: '.72rem', color: 'var(--g4)', marginTop: '.2rem' }}>Scan to pay · {modalPlan.name} plan</div>
                        </>
                      ) : (
                        <>
                          <div style={{ fontSize: '2.5rem', marginBottom: '.5rem' }}>📱</div>
                          <div style={{ fontWeight: 600, color: 'var(--white)', fontSize: '.88rem', marginBottom: '.25rem' }}>Payment QR Code</div>
                          <div style={{ fontSize: '.75rem', color: 'var(--g4)' }}>Contact support for payment details</div>
                        </>
                      )}
                    </div>

                    <div style={{ background: 'rgba(27,111,216,.08)', border: '1px solid rgba(27,111,216,.2)', borderRadius: 'var(--r)', padding: '.9rem', marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.8rem' }}>
                        <span style={{ color: 'var(--g3)' }}>Amount to Send</span>
                        <span style={{ color: 'var(--blue-lt)', fontWeight: 700, fontFamily: 'var(--fd)' }}>{modalPlan.price}/month</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.8rem', marginTop: '.35rem' }}>
                        <span style={{ color: 'var(--g3)' }}>Duration</span>
                        <span style={{ color: 'var(--white)', fontWeight: 600 }}>30 days from approval</span>
                      </div>
                    </div>

                    <p style={{ fontSize: '.78rem', color: 'var(--g3)', lineHeight: 1.65, marginBottom: '1.25rem' }}>
                      Send the exact amount then take a screenshot of the confirmation. Upload it in the next step.
                    </p>

                    <button className="action-btn" style={{ width: '100%' }} onClick={() => setStep(2)}>
                      {"I've Sent the Payment →"}
                    </button>
                  </>
                )}

                {step === 2 && (
                  <>
                    <div style={{ fontSize: '.72rem', fontWeight: 700, color: 'var(--blue-lt)', letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: '.75rem' }}>
                      Step 2 — Upload Payment Screenshot
                    </div>

                    <div style={{ padding: '.6rem .75rem', background: 'rgba(255,255,255,.04)', borderRadius: 'calc(var(--r)/2)', fontSize: '.78rem', color: 'var(--g3)', marginBottom: '1rem' }}>
                      Payment via <strong style={{ color: 'var(--white)' }}>{paymentMethod}</strong> · {modalPlan.name} · {modalPlan.price}/mo
                    </div>

                    <div className="form-group">
                      <label className="form-label">Payment Confirmation Screenshot</label>
                      <input ref={fileRef} type="file" accept="image/*" className="form-input" onChange={handleFileChange} style={{ cursor: 'pointer' }} />
                    </div>

                    {preview && (
                      <div style={{ marginBottom: '1rem', borderRadius: 'var(--r)', overflow: 'hidden', border: '1px solid var(--border)' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={preview} alt="Payment proof preview" style={{ width: '100%', maxHeight: 260, objectFit: 'contain', background: 'var(--card)' }} />
                      </div>
                    )}

                    {submitError && (
                      <div style={{ color: '#ef4444', fontSize: '.78rem', marginBottom: '.75rem', padding: '.5rem .75rem', background: 'rgba(239,68,68,.08)', borderRadius: 'var(--r)' }}>
                        {submitError}
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: '.75rem' }}>
                      <button className="action-btn ghost" style={{ flex: 1 }} onClick={() => setStep(1)} disabled={submitting}>← Back</button>
                      <button className="action-btn" style={{ flex: 2 }} onClick={handleSubmit} disabled={!file || submitting}>
                        {submitting ? 'Submitting…' : 'Submit Payment Proof'}
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
