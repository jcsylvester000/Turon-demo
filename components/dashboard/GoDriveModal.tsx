'use client';
import { useState } from 'react';

interface Props {
  onClose: () => void;
}

const GODRIVE_TYPES = ['Delivery', 'Pickup', 'Same-Day Courier', 'Bulk Freight'];

export default function GoDriveModal({ onClose }: Props) {
  const [serviceType, setServiceType]       = useState('');
  const [serviceDate, setServiceDate]       = useState('');
  const [pickupAddress, setPickupAddress]   = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes]                   = useState('');
  const [submitting, setSubmitting]         = useState(false);
  const [submitted, setSubmitted]           = useState(false);
  const [error, setError]                   = useState('');

  const today = new Date().toISOString().split('T')[0];

  const canSubmit = serviceType && serviceDate && pickupAddress && deliveryAddress;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/user/requests/network', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service: 'GODRIVE',
          serviceType,
          serviceDate,
          address: `From: ${pickupAddress} → To: ${deliveryAddress}`,
          operators: [],
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Submission failed'); setSubmitting(false); return; }
      setSubmitted(true);
      setTimeout(() => onClose(), 2000);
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
      <div className="modal-box" style={{ maxWidth: 560, width: '100%' }}>
        {/* Header */}
        <div className="modal-header">
          <div className="modal-title">Book GoDrive Logistics</div>
          <button className="modal-close" onClick={onClose} aria-label="Close">&#x2715;</button>
        </div>

        {submitted ? (
          <div style={{ textAlign: 'center', padding: '2rem 0' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '.75rem' }}>&#10003;</div>
            <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--white)', marginBottom: '.5rem' }}>
              Booking Submitted!
            </div>
            <p style={{ fontSize: '.85rem', color: 'var(--g2)', lineHeight: 1.7 }}>
              A GoDrive operator will contact you within 24 hours.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Service Type</label>
                <select
                  className="form-input"
                  value={serviceType}
                  onChange={e => setServiceType(e.target.value)}
                  required
                >
                  <option value="">Select type...</option>
                  {GODRIVE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Service Date</label>
                <input
                  type="date"
                  className="form-input"
                  min={today}
                  value={serviceDate}
                  onChange={e => setServiceDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Pickup Address</label>
              <input
                type="text"
                className="form-input"
                placeholder="Full pickup address"
                value={pickupAddress}
                onChange={e => setPickupAddress(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Delivery Address</label>
              <input
                type="text"
                className="form-input"
                placeholder="Full delivery address"
                value={deliveryAddress}
                onChange={e => setDeliveryAddress(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Additional Notes <span style={{ color: 'var(--g4)', fontWeight: 400 }}>(optional)</span></label>
              <textarea
                className="form-input"
                placeholder="Special instructions, item descriptions, contact details..."
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
                style={{ resize: 'vertical' }}
              />
            </div>

            {error && (
              <p style={{ color: '#f87171', fontSize: '.82rem', marginBottom: '.75rem' }}>{error}</p>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '.75rem', marginTop: '.5rem' }}>
              <button type="button" className="action-btn ghost" onClick={onClose} disabled={submitting}>
                Cancel
              </button>
              <button
                type="submit"
                className="action-btn"
                disabled={!canSubmit || submitting}
              >
                {submitting ? 'Submitting...' : 'Book GoDrive →'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
