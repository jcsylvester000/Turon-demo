'use client';
import { useEffect, useState } from 'react';
import AirconModal from '@/components/dashboard/AirconModal';
import GoDriveModal from '@/components/dashboard/GoDriveModal';

type ServiceTab = 'ACT_AIRCON' | 'GODRIVE';

interface NetRequest {
  id: string;
  service: string;
  serviceType: string;
  serviceDate: string;
  address: string;
  operators: string[];
  status: string;
  createdAt: string;
}

function statusClass(s: string) {
  const map: Record<string, string> = {
    PENDING: 'pending', OPERATOR_ASSIGNED: 'operator-assigned',
    CONFIRMED: 'confirmed', CANCELLED: 'cancelled',
  };
  return map[s] || 'pending';
}

function statusLabel(s: string) {
  const map: Record<string, string> = {
    PENDING: 'Pending', OPERATOR_ASSIGNED: 'Operator Assigned',
    CONFIRMED: 'Confirmed', CANCELLED: 'Cancelled',
  };
  return map[s] || s;
}

export default function NetworksPage() {
  const [tab, setTab]           = useState<ServiceTab>('ACT_AIRCON');
  const [requests, setRequests] = useState<NetRequest[]>([]);
  const [showAircon, setShowAircon]   = useState(false);
  const [showGodrive, setShowGodrive] = useState(false);

  function loadRequests() {
    fetch('/api/user/requests/network')
      .then(r => r.json())
      .then(d => setRequests(d.requests || []))
      .catch(() => {});
  }

  useEffect(() => { loadRequests(); }, []);

  function handleAirconClose() {
    setShowAircon(false);
    loadRequests();
  }

  function handleGodriveClose() {
    setShowGodrive(false);
    loadRequests();
  }

  const filtered = requests.filter(r => r.service === tab);

  return (
    <>
      {showAircon  && <AirconModal  onClose={handleAirconClose}  />}
      {showGodrive && <GoDriveModal onClose={handleGodriveClose} />}

      <div className="dash-header">
        <div className="dash-greeting">Services Networks</div>
        <div className="dash-subline">Book aircon services or logistics operators across the Philippines</div>
      </div>

      <div style={{ display: 'flex', gap: '.5rem', marginBottom: '1.5rem' }}>
        {(['ACT_AIRCON', 'GODRIVE'] as ServiceTab[]).map(t => (
          <button
            key={t}
            className={`action-btn${tab === t ? '' : ' ghost'}`}
            onClick={() => setTab(t)}
          >
            {t === 'ACT_AIRCON' ? '\u2744\uFE0F ACT Aircon Services' : '\uD83D\uDE97 GoDrive Logistics'}
          </button>
        ))}
      </div>

      <div className="content-section" style={{ marginBottom: '1.5rem' }}>
        <div className="section-header">
          <div>
            <div className="section-title">
              {tab === 'ACT_AIRCON' ? '\u2744\uFE0F ACT Aircon Services' : '\uD83D\uDE97 GoDrive Logistics'}
            </div>
            <div className="section-subtitle">
              {tab === 'ACT_AIRCON'
                ? 'Connect with certified aircon technicians near you for cleaning, repair, installation, and maintenance.'
                : 'Book same-day delivery, pickup, or freight operators anywhere in Metro Manila.'}
            </div>
          </div>
          <button
            className="action-btn"
            onClick={() => tab === 'ACT_AIRCON' ? setShowAircon(true) : setShowGodrive(true)}
          >
            + Book Service
          </button>
        </div>

        <div style={{ marginTop: '1rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '.6rem' }}>
          {tab === 'ACT_AIRCON' ? (
            ['Installation', 'Cleaning', 'Repair', 'Maintenance'].map(s => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '.5rem', fontSize: '.82rem', color: 'var(--g2)' }}>
                <span style={{ color: 'var(--blue)', fontWeight: 700 }}>\u2713</span> {s}
              </div>
            ))
          ) : (
            ['Delivery', 'Pickup', 'Same-Day Courier', 'Bulk Freight'].map(s => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '.5rem', fontSize: '.82rem', color: 'var(--g2)' }}>
                <span style={{ color: 'var(--blue)', fontWeight: 700 }}>\u2713</span> {s}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="content-section">
        <div className="section-header">
          <div>
            <div className="section-title">My {tab === 'ACT_AIRCON' ? 'Aircon' : 'GoDrive'} Requests</div>
            <div className="section-subtitle">{filtered.length} request{filtered.length !== 1 ? 's' : ''}</div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">{tab === 'ACT_AIRCON' ? '\u2744\uFE0F' : '\uD83D\uDE97'}</div>
            <div className="empty-state-text">No {tab === 'ACT_AIRCON' ? 'aircon' : 'GoDrive'} requests yet.</div>
            <button
              className="action-btn"
              style={{ marginTop: '1rem' }}
              onClick={() => tab === 'ACT_AIRCON' ? setShowAircon(true) : setShowGodrive(true)}
            >
              + Book Your First Service
            </button>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Date</th>
                <th>Address</th>
                <th>Operators</th>
                <th>Status</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => (
                <tr key={r.id}>
                  <td>{r.serviceType}</td>
                  <td style={{ color: 'var(--g2)' }}>{r.serviceDate}</td>
                  <td style={{ color: 'var(--g3)', fontSize: '.78rem', maxWidth: 180 }}>{r.address}</td>
                  <td style={{ fontSize: '.75rem', color: 'var(--g3)' }}>
                    {r.operators?.length > 0
                      ? r.operators.join(', ')
                      : <span style={{ color: 'var(--g4)' }}>Auto-match</span>}
                  </td>
                  <td>
                    <span className={`status-badge ${statusClass(r.status)}`}>{statusLabel(r.status)}</span>
                  </td>
                  <td style={{ color: 'var(--g4)', fontSize: '.75rem' }}>
                    {new Date(r.createdAt).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
