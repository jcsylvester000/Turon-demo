'use client';
import { useEffect, useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend,
} from 'recharts';

interface AnalyticsData {
  planDistribution: { FREE: number; STARTER: number; GROWTH: number };
  signupsByPeriod: { date: string; count: number }[];
  topAgencies: { agency: string; count: number }[];
  topServices: { service: string; count: number }[];
  totalUsers: number;
  upgrades: number;
  dateRange: { from: string; to: string };
}

const PIE_COLORS = ['#6b7280', '#60a5fa', '#4ade80'];
const RADIAN = Math.PI / 180;

function PieLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }: any) {
  if (percent < 0.05) return null;
  const r = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
}

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="content-section" style={{ padding: '1.25rem 1.5rem', textAlign: 'center' }}>
      <div style={{ fontSize: '1.8rem', fontWeight: 700, fontFamily: 'var(--fd)', color: 'var(--white)' }}>{value}</div>
      <div style={{ fontSize: '.8rem', color: 'var(--g2)', marginTop: '.2rem' }}>{label}</div>
      {sub && <div style={{ fontSize: '.7rem', color: 'var(--g4)', marginTop: '.15rem' }}>{sub}</div>}
    </div>
  );
}

const toDateInput = (d: Date) => d.toISOString().slice(0, 10);

export default function AdminAnalyticsPage() {
  const today = new Date();
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(today.getDate() - 30);

  const [from, setFrom] = useState(toDateInput(thirtyDaysAgo));
  const [to, setTo] = useState(toDateInput(today));
  const [group, setGroup] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const params = new URLSearchParams({ from, to, group });
    const res = await fetch(`/api/admin/analytics?${params}`);
    const d = await res.json();
    setData(d);
    setLoading(false);
  }

  useEffect(() => { load(); }, [from, to, group]);

  function setPreset(days: number) {
    const t = new Date();
    const f = new Date(t);
    f.setDate(t.getDate() - days);
    setFrom(toDateInput(f));
    setTo(toDateInput(t));
    setGroup(days <= 7 ? 'daily' : days <= 60 ? 'daily' : 'monthly');
  }

  const pieData = data ? [
    { name: 'Free', value: data.planDistribution.FREE },
    { name: 'Starter', value: data.planDistribution.STARTER },
    { name: 'Growth', value: data.planDistribution.GROWTH },
  ] : [];

  const tooltipStyle = { background: '#1a1a2e', border: '1px solid rgba(255,255,255,.1)', borderRadius: 8, fontSize: 12 };

  return (
    <>
      <div className="dash-header">
        <div className="dash-greeting">Analytics</div>
        <div className="dash-subline">Platform usage, growth, and plan distribution</div>
      </div>

      {/* Controls */}
      <div className="content-section" style={{ padding: '1rem 1.25rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
            {[7, 30, 90].map(d => (
              <button key={d} className="action-btn ghost" style={{ padding: '.35rem .8rem', fontSize: '.75rem' }} onClick={() => setPreset(d)}>
                Last {d}d
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '.5rem', alignItems: 'center' }}>
            <input type="date" className="form-input" style={{ padding: '.4rem .7rem', fontSize: '.8rem', width: 'auto' }} value={from} onChange={e => setFrom(e.target.value)} />
            <span style={{ color: 'var(--g4)', fontSize: '.8rem' }}>to</span>
            <input type="date" className="form-input" style={{ padding: '.4rem .7rem', fontSize: '.8rem', width: 'auto' }} value={to} onChange={e => setTo(e.target.value)} />
          </div>
          <div style={{ display: 'flex', gap: '.5rem' }}>
            {(['daily', 'weekly', 'monthly'] as const).map(g => (
              <button key={g} className={`action-btn${group === g ? '' : ' ghost'}`} style={{ padding: '.35rem .8rem', fontSize: '.75rem', textTransform: 'capitalize' }} onClick={() => setGroup(g)}>
                {g}
              </button>
            ))}
          </div>
          <button className="action-btn" style={{ padding: '.35rem .8rem', fontSize: '.75rem', marginLeft: 'auto' }} onClick={load}>
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem' }}><div className="spinner" /></div>
      ) : !data ? null : (
        <>
          {/* Stat cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            <StatCard label="Total Users" value={data.totalUsers} />
            <StatCard label="Free Plan" value={data.planDistribution.FREE} sub={`${data.totalUsers ? Math.round(data.planDistribution.FREE / data.totalUsers * 100) : 0}% of users`} />
            <StatCard label="Starter Plan" value={data.planDistribution.STARTER} sub={`${data.totalUsers ? Math.round(data.planDistribution.STARTER / data.totalUsers * 100) : 0}% of users`} />
            <StatCard label="Growth Plan" value={data.planDistribution.GROWTH} sub={`${data.totalUsers ? Math.round(data.planDistribution.GROWTH / data.totalUsers * 100) : 0}% of users`} />
            <StatCard label="Paid Upgrades" value={data.upgrades} sub="in selected range" />
          </div>

          {/* Signups over time */}
          <div className="content-section" style={{ marginBottom: '1.5rem', padding: '1.5rem' }}>
            <div className="section-title" style={{ marginBottom: '1.25rem' }}>User Signups Over Time</div>
            {data.signupsByPeriod.length === 0 ? (
              <div className="empty-state" style={{ padding: '2rem' }}>
                <div className="empty-state-icon">📈</div>
                <div className="empty-state-text">No signups in this date range.</div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={data.signupsByPeriod} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSignups" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" />
                  <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: '#e5e7eb' }} itemStyle={{ color: '#60a5fa' }} />
                  <Area type="monotone" dataKey="count" name="Signups" stroke="#60a5fa" strokeWidth={2} fill="url(#colorSignups)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Plan distribution + top agencies */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
            {/* Plan pie chart */}
            <div className="content-section" style={{ padding: '1.5rem' }}>
              <div className="section-title" style={{ marginBottom: '1rem' }}>Plan Distribution</div>
              {pieData.every(d => d.value === 0) ? (
                <div className="empty-state" style={{ padding: '2rem' }}>
                  <div className="empty-state-icon">🥧</div>
                  <div className="empty-state-text">No data yet.</div>
                </div>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" labelLine={false} label={PieLabel}>
                        {pieData.map((_, index) => (
                          <Cell key={index} fill={PIE_COLORS[index]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '1.25rem', marginTop: '.75rem' }}>
                    {pieData.map((d, i) => (
                      <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '.35rem', fontSize: '.78rem', color: 'var(--g3)' }}>
                        <div style={{ width: 10, height: 10, borderRadius: 2, background: PIE_COLORS[i] }} />
                        {d.name} ({d.value})
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Top AI Agencies */}
            <div className="content-section" style={{ padding: '1.5rem' }}>
              <div className="section-title" style={{ marginBottom: '1rem' }}>Top AI Agencies Requested</div>
              {data.topAgencies.length === 0 ? (
                <div className="empty-state" style={{ padding: '2rem' }}>
                  <div className="empty-state-icon">🤖</div>
                  <div className="empty-state-text">No agency requests in this range.</div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={data.topAgencies} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" horizontal={false} />
                    <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                    <YAxis type="category" dataKey="agency" tick={{ fill: '#9ca3af', fontSize: 10 }} tickLine={false} axisLine={false} width={120} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="count" name="Requests" fill="#60a5fa" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Top Services */}
          <div className="content-section" style={{ padding: '1.5rem' }}>
            <div className="section-title" style={{ marginBottom: '1rem' }}>Top Services & Networks Used</div>
            {data.topServices.length === 0 ? (
              <div className="empty-state" style={{ padding: '2rem' }}>
                <div className="empty-state-icon">🔗</div>
                <div className="empty-state-text">No service requests in this range.</div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={data.topServices} margin={{ top: 8, right: 16, left: -20, bottom: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" />
                  <XAxis dataKey="service" tick={{ fill: '#9ca3af', fontSize: 10 }} tickLine={false} axisLine={false} angle={-20} textAnchor="end" interval={0} />
                  <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="count" name="Requests" fill="#4ade80" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </>
      )}
    </>
  );
}
