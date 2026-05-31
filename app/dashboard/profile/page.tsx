'use client';
import { useSession, signOut } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useProfile } from '@/context/ProfileContext';

const BUSINESS_TYPE_OPTIONS = [
  { value: '', label: 'Select type...' },
  { value: 'sole', label: 'Sole Proprietorship' },
  { value: 'partnership', label: 'Partnership' },
  { value: 'smc', label: 'SMC / One Person Corp' },
  { value: 'corp', label: 'Corporation' },
];

const INDUSTRY_OPTIONS = [
  { value: '', label: 'Select industry...' },
  { value: 'food', label: 'Food & Beverage' },
  { value: 'retail', label: 'Retail / Trading' },
  { value: 'services', label: 'Services' },
  { value: 'health', label: 'Health & Wellness' },
  { value: 'logistics', label: 'Logistics / Transport' },
  { value: 'tech', label: 'Technology' },
  { value: 'education', label: 'Education' },
  { value: 'construction', label: 'Construction / Real Estate' },
  { value: 'other', label: 'Other' },
];

const TEAM_SIZE_OPTIONS = [
  { value: '', label: 'Select size...' },
  { value: '1', label: 'Just me' },
  { value: '2-5', label: '2–5 people' },
  { value: '6-15', label: '6–15 people' },
  { value: '16-50', label: '16–50 people' },
  { value: '51+', label: '51+ people' },
];

const SOURCE_OPTIONS = [
  { value: '', label: 'Select source...' },
  { value: 'google', label: 'Google / Search' },
  { value: 'social', label: 'Social Media' },
  { value: 'referral', label: 'Referral' },
  { value: 'event', label: 'Event / Webinar' },
  { value: 'wom', label: 'Word of Mouth' },
  { value: 'other', label: 'Other' },
];

function Banner({ msg, type }: { msg: string; type: 'ok' | 'err' }) {
  return (
    <div style={{
      marginTop: '.75rem',
      padding: '.55rem .9rem',
      borderRadius: 'var(--r)',
      fontSize: '.8rem',
      fontWeight: 500,
      background: type === 'ok' ? 'rgba(74,222,128,.08)' : 'rgba(239,68,68,.08)',
      color: type === 'ok' ? '#4ade80' : '#ef4444',
      border: `1px solid ${type === 'ok' ? 'rgba(74,222,128,.2)' : 'rgba(239,68,68,.2)'}`,
    }}>
      {msg}
    </div>
  );
}

export default function ProfilePage() {
  const { data: session } = useSession();
  const router = useRouter();
  const sessionUser = session?.user as any;
  const { tier, expiresAt: ctxExpiresAt, refresh: refreshContext } = useProfile();

  // Delete account state
  const [deleteOpen, setDeleteOpen]   = useState(false);
  const [deleteInput, setDeleteInput] = useState('');
  const [deleting, setDeleting]       = useState(false);
  const [deleteErr, setDeleteErr]     = useState('');

  const [profile, setProfile] = useState<any>(null);

  // Profile form state
  const [pName, setPName]         = useState('');
  const [pBizName, setPBizName]   = useState('');
  const [pBizType, setPBizType]   = useState('');
  const [pIndustry, setPIndustry] = useState('');
  const [pTeamSize, setPTeamSize] = useState('');
  const [pSource, setPSource]     = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ text: string; type: 'ok' | 'err' } | null>(null);

  // Password form state
  const [pwCurrent, setPwCurrent]   = useState('');
  const [pwNew, setPwNew]           = useState('');
  const [pwConfirm, setPwConfirm]   = useState('');
  const [pwSaving, setPwSaving]     = useState(false);
  const [pwMsg, setPwMsg]           = useState<{ text: string; type: 'ok' | 'err' } | null>(null);

  useEffect(() => {
    fetch('/api/user/profile')
      .then(r => r.json())
      .then(d => {
        if (d.user) {
          setProfile(d.user);
          setPName(d.user.name || '');
          setPBizName(d.user.businessName || '');
          setPBizType(d.user.businessType || '');
          setPIndustry(d.user.industry || '');
          setPTeamSize(d.user.teamSize || '');
          setPSource(d.user.source || '');
        }
      })
      .catch(() => {});
  }, []);

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMsg(null);
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: pName, businessName: pBizName, businessType: pBizType, industry: pIndustry, teamSize: pTeamSize, source: pSource }),
      });
      if (res.ok) {
        setProfileMsg({ text: 'Profile saved successfully.', type: 'ok' });
        refreshContext();
      } else {
        const d = await res.json();
        setProfileMsg({ text: d.error || 'Failed to save profile.', type: 'err' });
      }
    } catch {
      setProfileMsg({ text: 'Network error. Please try again.', type: 'err' });
    } finally {
      setProfileSaving(false);
    }
  }

  async function handlePasswordSave(e: React.FormEvent) {
    e.preventDefault();
    if (pwNew !== pwConfirm) { setPwMsg({ text: 'New passwords do not match.', type: 'err' }); return; }
    if (pwNew.length < 8)    { setPwMsg({ text: 'Password must be at least 8 characters.', type: 'err' }); return; }
    setPwSaving(true);
    setPwMsg(null);
    try {
      const res = await fetch('/api/user/password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: pwCurrent, newPassword: pwNew }),
      });
      if (res.ok) {
        setPwMsg({ text: 'Password updated successfully.', type: 'ok' });
        setPwCurrent(''); setPwNew(''); setPwConfirm('');
      } else {
        const d = await res.json();
        setPwMsg({ text: d.error || 'Failed to update password.', type: 'err' });
      }
    } catch {
      setPwMsg({ text: 'Network error. Please try again.', type: 'err' });
    } finally {
      setPwSaving(false);
    }
  }

  async function handleDeleteAccount() {
    if (deleteInput !== 'DELETE') return;
    setDeleting(true);
    setDeleteErr('');
    try {
      const res = await fetch('/api/user/account', { method: 'DELETE' });
      if (res.ok) {
        await signOut({ redirect: false });
        router.push('/');
      } else {
        const d = await res.json();
        setDeleteErr(d.error || 'Deletion failed. Please try again.');
        setDeleting(false);
      }
    } catch {
      setDeleteErr('Network error. Please try again.');
      setDeleting(false);
    }
  }

  const displayName = pName || sessionUser?.name || 'User';
  const expiry = ctxExpiresAt
    ? new Date(ctxExpiresAt).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })
    : null;

  return (
    <>
      <div className="dash-header">
        <div className="dash-greeting">My Profile</div>
        <div className="dash-subline">Manage your account, subscription, and privacy settings</div>
      </div>

      {/* Avatar row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.75rem' }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--fd)', fontWeight: 800, fontSize: '1.4rem', color: '#fff', flexShrink: 0 }}>
          {displayName.charAt(0).toUpperCase()}
        </div>
        <div>
          <div style={{ fontFamily: 'var(--fd)', fontSize: '1.1rem', fontWeight: 800, color: 'var(--white)' }}>{displayName}</div>
          <div style={{ fontSize: '.82rem', color: 'var(--g3)', marginTop: '.15rem' }}>{profile?.email ?? sessionUser?.email}</div>
          <div style={{ marginTop: '.4rem' }}>
            <span className={`tier-badge sm ${tier.toLowerCase()}`}>{tier} Plan</span>
          </div>
        </div>
      </div>

      <div className="profile-grid">
        <div className="profile-card">
          <div className="pc-title">Account Information</div>
          <div className="pc-row"><span className="pc-label">Email</span><span className="pc-val" style={{ fontSize: '.8rem' }}>{profile?.email ?? sessionUser?.email}</span></div>
          <div className="pc-row"><span className="pc-label">Role</span><span className="pc-val">{profile?.role ?? 'USER'}</span></div>
          <div className="pc-row"><span className="pc-label">Member Since</span><span className="pc-val">{profile?.joinedDate ?? '-'}</span></div>
        </div>

        <div className="profile-card">
          <div className="pc-title">Subscription</div>
          <div className="pc-row"><span className="pc-label">Current Plan</span><span className="pc-val"><span className={`tier-badge sm ${tier.toLowerCase()}`}>{tier}</span></span></div>
          <div className="pc-row"><span className="pc-label">Expires</span><span className="pc-val">{expiry ?? (tier === 'FREE' ? 'N/A' : '-')}</span></div>
          <div className="pc-row"><span className="pc-label">AI Agency Requests</span><span className="pc-val">{tier === 'FREE' ? '0' : tier === 'STARTER' ? '1 / month' : '2 / month'}</span></div>
          <div className="pc-row"><span className="pc-label">Networks Access</span><span className="pc-val" style={{ color: '#4ade80' }}>Active</span></div>
          <div style={{ marginTop: '1rem' }}>
            <Link href="/dashboard/upgrade" className="action-btn" style={{ display: 'inline-block', fontSize: '.8rem', padding: '.45rem 1rem' }}>Upgrade Plan</Link>
          </div>
        </div>
      </div>

      {/* Edit Profile */}
      <div className="profile-card full" style={{ marginTop: '1rem' }}>
        <div className="pc-title">Edit Profile</div>
        <form onSubmit={handleProfileSave}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1.5rem' }}>
            <div className="form-group"><label className="form-label">Full Name *</label><input className="form-input" value={pName} onChange={e => setPName(e.target.value)} placeholder="Your full name" required /></div>
            <div className="form-group"><label className="form-label">Business Name</label><input className="form-input" value={pBizName} onChange={e => setPBizName(e.target.value)} placeholder="Your business name" /></div>
            <div className="form-group"><label className="form-label">Business Type</label><select className="form-input" value={pBizType} onChange={e => setPBizType(e.target.value)}>{BUSINESS_TYPE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Industry</label><select className="form-input" value={pIndustry} onChange={e => setPIndustry(e.target.value)}>{INDUSTRY_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Team Size</label><select className="form-input" value={pTeamSize} onChange={e => setPTeamSize(e.target.value)}>{TEAM_SIZE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select></div>
            <div className="form-group"><label className="form-label">How You Found Us</label><select className="form-input" value={pSource} onChange={e => setPSource(e.target.value)}>{SOURCE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select></div>
          </div>
          <button type="submit" className="action-btn" disabled={profileSaving} style={{ marginTop: '.5rem' }}>{profileSaving ? 'Saving...' : 'Save Changes'}</button>
          {profileMsg && <Banner msg={profileMsg.text} type={profileMsg.type} />}
        </form>
      </div>

      {/* Change Password */}
      <div className="profile-card full" style={{ marginTop: '1rem' }}>
        <div className="pc-title">Change Password</div>
        <form onSubmit={handlePasswordSave}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0 1.5rem' }}>
            <div className="form-group"><label className="form-label">Current Password</label><input className="form-input" type="password" value={pwCurrent} onChange={e => setPwCurrent(e.target.value)} placeholder="Current password" autoComplete="current-password" required /></div>
            <div className="form-group"><label className="form-label">New Password</label><input className="form-input" type="password" value={pwNew} onChange={e => setPwNew(e.target.value)} placeholder="Min. 8 characters" autoComplete="new-password" required /></div>
            <div className="form-group"><label className="form-label">Confirm New Password</label><input className="form-input" type="password" value={pwConfirm} onChange={e => setPwConfirm(e.target.value)} placeholder="Repeat new password" autoComplete="new-password" required /></div>
          </div>
          <button type="submit" className="action-btn" disabled={pwSaving} style={{ marginTop: '.5rem' }}>{pwSaving ? 'Updating...' : 'Update Password'}</button>
          {pwMsg && <Banner msg={pwMsg.text} type={pwMsg.type} />}
        </form>
      </div>

      {/* ── Data Privacy — Delete Account ──────────────────────────────── */}
      <div className="profile-card full" style={{ marginTop: '1rem', borderColor: 'rgba(239,68,68,.2)' }}>
        <div className="pc-title" style={{ color: '#ef4444' }}>⚠ Data Privacy — Delete My Account</div>
        {!deleteOpen ? (
          <div>
            <p style={{ fontSize: '.82rem', color: 'var(--g2)', lineHeight: 1.7, marginBottom: '1rem' }}>
              Under the Philippine Data Privacy Act of 2012 (RA 10173), you have the right to erasure. Deleting your account will permanently remove your profile, subscription, document requests, network requests, and all associated data from our systems.{' '}
              <strong style={{ color: 'var(--white)' }}>This action cannot be undone.</strong>
            </p>
            <button
              style={{ background: 'transparent', border: '1px solid rgba(239,68,68,.4)', color: '#ef4444', padding: '.45rem 1.1rem', borderRadius: 'var(--r)', fontSize: '.78rem', fontWeight: 600, cursor: 'pointer' }}
              onClick={() => setDeleteOpen(true)}
            >
              Request Account Deletion
            </button>
          </div>
        ) : (
          <div>
            <div style={{ background: 'rgba(239,68,68,.06)', border: '1px solid rgba(239,68,68,.2)', borderRadius: 'var(--r)', padding: '1rem', marginBottom: '1rem' }}>
              <p style={{ fontSize: '.8rem', color: '#ef4444', fontWeight: 700, marginBottom: '.35rem' }}>You are about to permanently delete your account.</p>
              <p style={{ fontSize: '.76rem', color: 'var(--g2)', lineHeight: 1.65 }}>
                All your data will be erased immediately and cannot be recovered. Type{' '}
                <strong style={{ color: 'var(--white)', fontFamily: 'monospace' }}>DELETE</strong> in the box below to confirm.
              </p>
            </div>
            <div className="form-group">
              <label className="form-label">Type DELETE to confirm</label>
              <input
                className="form-input"
                value={deleteInput}
                onChange={e => { setDeleteInput(e.target.value); setDeleteErr(''); }}
                placeholder="DELETE"
                autoComplete="off"
                style={{ borderColor: deleteInput === 'DELETE' ? '#ef4444' : undefined }}
              />
            </div>
            {deleteErr && <p style={{ fontSize: '.78rem', color: '#ef4444', marginBottom: '.75rem' }}>{deleteErr}</p>}
            <div style={{ display: 'flex', gap: '.75rem' }}>
              <button
                style={{
                  flex: 2,
                  background: deleteInput === 'DELETE' ? '#dc2626' : 'rgba(239,68,68,.12)',
                  color: deleteInput === 'DELETE' ? '#fff' : '#ef4444',
                  border: 'none', borderRadius: 'var(--r)', padding: '.6rem 1rem',
                  fontSize: '.8rem', fontWeight: 700,
                  cursor: deleteInput === 'DELETE' ? 'pointer' : 'not-allowed',
                  transition: 'all .2s',
                }}
                onClick={handleDeleteAccount}
                disabled={deleteInput !== 'DELETE' || deleting}
              >
                {deleting ? 'Deleting account...' : 'Permanently Delete My Account'}
              </button>
              <button
                className="action-btn ghost"
                style={{ flex: 1 }}
                onClick={() => { setDeleteOpen(false); setDeleteInput(''); setDeleteErr(''); }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
