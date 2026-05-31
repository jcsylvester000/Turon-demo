'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Stats {
  totalUsers: number;
  starterCount: number;
  growthCount: number;
  freeCount: number;
  pendingDocs: number;
  pendingNetwork: number;
  recentUsers: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/stats')
      .then(r => r.json())
      .then(d => { setStats(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="dash-header">
        <div className="dash-greeting">Admin Dashboard</div>
        <div className="dash-subline">Platform overview and management</div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}><div className="spinner" /></div>
      ) : stats ? (
        <>
          {/* Stats */}
          <div className="stats-strip">
            <div className="stat-chip">
              <div className="sc-val">{stats.totalUsers}</div>
              <div className="sc-label">Total Users</div>
            </div>
            <div className="stat-chip">
              <div className="sc-val" style={{ color: '#4ade80' }}>{stats.growthCount}</div>
              <div className="sc-label">Growth Plan</div>
            </div>
            <div className="stat-chip">
              <div className="sc-val" style={{ color: 'var(--blue-lt)' }}>{stats.starterCount}</div>
              <div className="sc-label">Starter Plan</div>
            </div>
            <div className="stat-chip">
              <div className="sc-val" style={{ color: 'var(--g3)' }}>{stats.freeCount}</div>
              <div className="sc-label">Free Plan</div>
            </div>
          </div>

          {/* Action banners */}
          {(stats.pendingDocs > 0 || stats.pendingNetwork > 0) && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
              {stats.pendingDocs > 0 && (
                <div className="upgrade-banner" style={{ margin: 0 }}>
                  <div>
                    <div className="ub-title">📄 {stats.pendingDocs} Pending Document Request{stats.pendingDocs !== 1 ? 's' : ''}</div>
                    <div className="ub-sub">Review and upload completed documents for waiting users.</div>
                  </div>
                  <Link href="/admin/documents"><button className="action-btn">Review →</button></Link>
                </div>
              )}
              {stats.pendingNetwork > 0 && (
                <div className="upgrade-banner" style={{ margin: 0 }}>
                  <div>
                    <div className="ub-title">🔗 {stats.pendingNetwork} Pending Network Request{stats.pendingNetwork !== 1 ? 's' : ''}</div>
                    <div className="ub-sub">Assign operators to pending ACT Aircon and GoDrive requests.</div>
                  </div>
                  <Link href="/admin/network"><button className="action-btn">Assign →</button></Link>
                </div>
              )}
            </div>
          )}

          {/* Quick actions */}
          <div className="dash-section">
            <div className="dash-section-title">Quick Actions</div>
            <div className="card-grid">
              {[
                { icon: '👥', title: 'Manage Users', desc: 'View all users, update subscription tiers, and review account details.', href: '/admin/users' },
                { icon: '📄', title: 'Document Requests', desc: `${stats.pendingDocs} pending — Upload completed documents and update request status.`, href: '/admin/documents' },
                { icon: '🔗', title: 'Network Requests', desc: `${stats.pendingNetwork} pending — Assign operators to ACT Aircon and GoDrive requests.`, href: '/admin/network' },
                { icon: '🔍', title: 'Audit Log', desc: 'Review platform activity, user actions, and admin operations.', href: '/admin/audit' },
              ].map(a => (
                <Link key={a.title} href={a.href} style={{ textDecoration: 'none' }}>
                  <div className="dash-card">
                    <div className="dc-icon">{a.icon}</div>
                    <div className="dc-title">{a.title}</div>
                    <div className="dc-desc">{a.desc}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Revenue summary */}
          <div className="content-section">
            <div className="section-title" style={{ marginBottom: '1rem' }}>Platform Summary</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem' }}>
              <div style={{ textAlign: 'center', padding: '.75rem' }}>
                <div style={{ fontFamily: 'var(--fd)', fontSize: '1.8rem', fontWeight: 800, color: 'var(--white)' }}>{stats.recentUsers}</div>
                <div style={{ fontSize: '.72rem', color: 'var(--g3)', marginTop: '.2rem' }}>New users (7 days)</div>
              </div>
              <div style={{ textAlign: 'center', padding: '.75rem' }}>
                <div style={{ fontFamily: 'var(--fd)', fontSize: '1.8rem', fontWeight: 800, color: 'var(--blue-lt)' }}>
                  {stats.totalUsers > 0 ? Math.round(((stats.starterCount + stats.growthCount) / stats.totalUsers) * 100) : 0}%
                </div>
                <div style={{ fontSize: '.72rem', color: 'var(--g3)', marginTop: '.2rem' }}>Paid conversion rate</div>
              </div>
              <div style={{ textAlign: 'center', padding: '.75rem' }}>
                <div style={{ fontFamily: 'var(--fd)', fontSize: '1.8rem', fontWeight: 800, color: '#4ade80' }}>
                  ₱{((stats.starterCount * 499) + (stats.growthCount * 999)).toLocaleString()}
                </div>
                <div style={{ fontSize: '.72rem', color: 'var(--g3)', marginTop: '.2rem' }}>Est. monthly revenue</div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon">⚠️</div>
          <div className="empty-state-text">Failed to load stats. Check your database connection.</div>
        </div>
      )}
    </>
  );
}
