'use client';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useProfile } from '@/context/ProfileContext';

const AGENCIES = [
  { value: 'Market Research / Competitor Analysis', label: 'Market Research / Competitor Analysis', tier: 'STARTER', types: ['Full Competitor Analysis Report', 'Competitor Pricing Analysis', 'Market Share Analysis', 'SWOT Analysis'] },
  { value: 'Market Forecast / Analysis', label: 'Market Forecast / Analysis', tier: 'STARTER', types: ['3-Month Revenue Forecast', '6-Month Demand Forecast', 'Annual Business Projection', 'Industry Trend Report'] },
  { value: 'Documentation & SOP Creator', label: 'Documentation & SOP Creator', tier: 'STARTER', types: ['Operations SOP Document', 'HR Policy Manual', 'Employee Handbook', 'Quality Control Checklist'] },
  { value: 'Property Matchmaking Agency', label: 'Property Matchmaking Agency', tier: 'GROWTH', types: ['Property Search & Match', 'Commercial Space Analysis', 'Lease Negotiation Brief', 'Location Feasibility Study'] },
];

interface DocRequest {
  id: string;
  agency: string;
  requestType: string;
  status: string;
  fileName: string | null;
  fileUrl: string | null;
  providedAt: string | null;
  createdAt: string;
}

function statusClass(status: string) {
  return status.toLowerCase().replace('_', '-');
}

function statusLabel(status: string) {
  return status === 'OPERATOR_ASSIGNED' ? 'Assigned' : status.charAt(0) + status.slice(1).toLowerCase();
}

export default function AIAgencyPage() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const { tier } = useProfile();
  const canUse = tier !== 'FREE';

  const [requests, setRequests] = useState<DocRequest[]>([]);
  const [agency, setAgency] = useState('');
  const [requestType, setRequestType] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  const availableAgencies = AGENCIES.filter(a => tier === 'GROWTH' || a.tier === 'STARTER');
  const selectedAgency = AGENCIES.find(a => a.value === agency);

  useEffect(() => {
    fetch('/api/user/requests/document')
      .then(r => r.json())
      .then(d => setRequests(d.requests || []))
      .catch(() => {});
  }, [success]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!agency || !requestType) { setError('Please select an agency and request type.'); return; }
    setSubmitting(true);
    setError('');
    const res = await fetch('/api/user/requests/document', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agency, requestType }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) { setError(data.error || 'Submission failed'); return; }
    setSuccess(`Request submitted: ${requestType}`);
    setAgency('');
    setRequestType('');
    setShowForm(false);
    setTimeout(() => setSuccess(''), 4000);
  }

  return (
    <>
      <div className="dash-header">
        <div className="dash-greeting">AI Agency Tools</div>
        <div className="dash-subline">Submit requests to our expert AI agency team</div>
      </div>

      {!canUse && (
        <div className="upgrade-banner">
          <div>
            <div className="ub-title">AI Agency requires Starter or Growth plan</div>
            <div className="ub-sub">Upgrade to unlock market research, forecasting, documentation, and property matchmaking.</div>
          </div>
          <Link href="/dashboard/upgrade"><button className="action-btn">Upgrade Now →</button></Link>
        </div>
      )}

      {success && (
        <div className="toast success" style={{ position: 'relative', bottom: 'auto', right: 'auto', marginBottom: '1rem' }}>
          ✅ {success}
        </div>
      )}

      {canUse && (
        <div className="content-section" style={{ marginBottom: '1.5rem' }}>
          <div className="section-header">
            <div>
              <div className="section-title">New Request</div>
              <div className="section-subtitle">Select an agency tool and specify your document type</div>
            </div>
            <button className="action-btn ghost" onClick={() => setShowForm(f => !f)}>
              {showForm ? 'Cancel' : '+ New Request'}
            </button>
          </div>

          {showForm && (
            <form onSubmit={handleSubmit} style={{ marginTop: '1rem' }}>
              <div className="form-group">
                <label className="form-label">AI Agency Tool</label>
                <select className="form-input" value={agency} onChange={e => { setAgency(e.target.value); setRequestType(''); }} required>
                  <option value="">Select agency tool...</option>
                  {availableAgencies.map(a => (
                    <option key={a.value} value={a.value}>{a.label}</option>
                  ))}
                </select>
              </div>
              {selectedAgency && (
                <div className="form-group">
                  <label className="form-label">Document Type</label>
                  <select className="form-input" value={requestType} onChange={e => setRequestType(e.target.value)} required>
                    <option value="">Select document type...</option>
                    {selectedAgency.types.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              )}
              {error && <p className="form-error" style={{ marginBottom: '.75rem' }}>{error}</p>}
              <button type="submit" className="form-submit" style={{ width: 'auto', padding: '.6rem 1.5rem' }} disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Request history */}
      <div className="content-section">
        <div className="section-header">
          <div>
            <div className="section-title">My Document Requests</div>
            <div className="section-subtitle">{requests.length} total requests</div>
          </div>
        </div>
        {requests.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📄</div>
            <div className="empty-state-text">No document requests yet.<br />Submit your first request above.</div>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Agency</th>
                <th>Document Type</th>
                <th>Status</th>
                <th>File</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              {requests.map(r => (
                <tr key={r.id}>
                  <td style={{ color: 'var(--g2)', maxWidth: 200 }}>{r.agency}</td>
                  <td>{r.requestType}</td>
                  <td>
                    <span className={`status-badge ${statusClass(r.status)}`}>{statusLabel(r.status)}</span>
                  </td>
                  <td>
                    {r.fileUrl ? (
                      <a
                        href={r.fileUrl}
                        download={r.fileName || 'document'}
                        style={{ fontSize: '.75rem', color: 'var(--blue-lt)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '.3rem' }}
                      >
                        📎 {r.fileName || 'Download'}
                      </a>
                    ) : r.fileName ? (
                      <span style={{ fontSize: '.75rem', color: 'var(--blue-lt)' }}>📎 {r.fileName}</span>
                    ) : (
                      <span style={{ color: 'var(--g4)', fontSize: '.75rem' }}>—</span>
                    )}
                  </td>
                  <td style={{ color: 'var(--g3)', fontSize: '.78rem' }}>
                    {new Date(r.createdAt).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}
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
