'use client';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useProfile } from '@/context/ProfileContext';

const AI_AGENCIES = [
  { icon: '🔍', title: 'Market Research / Competitor Analysis', desc: 'Full competitor analysis, market sizing, and opportunity mapping tailored to your industry.', tier: 'STARTER' },
  { icon: '📊', title: 'Market Forecast / Analysis', desc: 'AI-driven revenue forecasts, demand projections, and trend analysis for your business.', tier: 'STARTER' },
  { icon: '📄', title: 'Documentation & SOP Creator', desc: 'Professional SOPs, HR manuals, and operations documents crafted for Philippine compliance.', tier: 'STARTER' },
  { icon: '🏢', title: 'Property Matchmaking Agency', desc: 'Find the ideal commercial space or property for expansion with curated matches.', tier: 'GROWTH' },
];

const NETWORKS = [
  { icon: '❌️', title: 'ACT Aircon Services', desc: 'Book certified aircon technicians for cleaning, repair, installation, and maintenance.', tag: 'ACT Aircon', href: '/dashboard/networks' },
  { icon: '🚗', title: 'GoDrive Logistics', desc: 'Same-day delivery and logistics operators. Register as an operator or book a delivery.', tag: 'GoDrive', href: '/dashboard/networks' },
];

export default function DashboardOverviewPage() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const { tier, loading: profileLoading } = useProfile();
  const [docCount, setDocCount] = useState(0);
  const [netCount, setNetCount] = useState(0);
  const [notifCount, setNotifCount] = useState(0);

  useEffect(() => {
    fetch('/api/user/requests/document').then(r => r.json()).then(d => setDocCount(d.requests?.length || 0)).catch(() => {});
    fetch('/api/user/requests/network').then(r => r.json()).then(d => setNetCount(d.requests?.length || 0)).catch(() => {});
    fetch('/api/user/notifications').then(r => r.json()).then(d => setNotifCount(d.notifications?.filter((n: any) => !n.read).length || 0)).catch(() => {});
  }, []);

  const canUseAgency = !profileLoading && tier !== 'FREE';
  const firstName = user?.name?.split(' ')[0] || 'there';
  const joinedDate = user?.joinedDate || '';

  return (
    <>
      <div className="dash-header">
        <div className="dash-greeting">Good day, {firstName}</div>
        <div className="dash-subline">
          <span>{user?.businessName}</span>
          <span style={{ opacity: .4 }}>-</span>
          <span className={`tier-badge sm ${tier.toLowerCase()}`}>{tier} Plan</span>
          {joinedDate && <><span style={{ opacity: .4 }}>-</span><span>Member since {joinedDate}</span></>}
        </div>
      </div>

      {/* Stats Strip */}
      <div className="stats-strip">
        <div className="stat-chip">
          <div className="sc-val">{docCount}</div>
          <div className="sc-label">AI Agency Requests</div>
        </div>
        <div className="stat-chip">
          <div className="sc-val">{netCount}</div>
          <div className="sc-label">Network Requests</div>
        </div>
        <div className="stat-chip">
          <div className="sc-val">{notifCount}</div>
          <div className="sc-label">Unread Notifications</div>
        </div>
        <div className="stat-chip">
          <div className="sc-val" style={{ color: tier === 'GROWTH' ? '#4ade80' : tier === 'STARTER' ? 'var(--blue-lt)' : 'var(--g3)' }}>{tier}</div>
          <div className="sc-label">Current Plan</div>
        </div>
      </div>

      {/* Upgrade banner for FREE users */}
      {tier === 'FREE' && (
        <div className="upgrade-banner">
          <div>
            <div className="ub-title">Unlock AI Agency Tools</div>
            <div className="ub-sub">Upgrade to Starter or Growth to access AI-powered market research, document creation, and more.</div>
          </div>
          <Link href="/dashboard/upgrade">
            <button className="action-btn">Upgrade Now</button>
          </Link>
        </div>
      )}

      {/* AI Agency section */}
      <div className="dash-section">
        <div className="dash-section-title">AI Agency Tools</div>
        <div className="card-grid">
          {AI_AGENCIES.map(agency => {
            const locked = !canUseAgency || (agency.tier === 'GROWTH' && tier !== 'GROWTH');
            return (
              <div key={agency.title} className="dash-card" style={{ opacity: locked ? .65 : 1 }}>
                {locked && <span className="dc-lock">🔒</span>}
                <div className="dc-icon">{agency.icon}</div>
                <div className="dc-title">{agency.title}</div>
                <div className="dc-desc">{agency.desc}</div>
                <span className={`tier-badge sm ${agency.tier.toLowerCase()}`}>{agency.tier}</span>
                {!locked ? (
                  <div style={{ marginTop: '.75rem' }}>
                    <Link href="/dashboard/ai-agency">
                      <button className="action-btn">Request</button>
                    </Link>
                  </div>
                ) : (
                  <div style={{ marginTop: '.75rem' }}>
                    <Link href="/dashboard/upgrade">
                      <button className="action-btn ghost">Upgrade to Access</button>
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Networks section */}
      <div className="dash-section">
        <div className="dash-section-title">Services Networks</div>
        <div className="card-grid">
          {NETWORKS.map(net => (
            <div key={net.title} className="dash-card">
              <div className="dc-icon">{net.icon}</div>
              <div className="dc-title">{net.title}</div>
              <div className="dc-desc">{net.desc}</div>
              <span className="svc-tag">{net.tag}</span>
              <div style={{ marginTop: '.75rem' }}>
                <Link href={net.href}>
                  <button className="action-btn">Access</button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
