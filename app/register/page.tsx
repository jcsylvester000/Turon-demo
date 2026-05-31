'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signIn } from 'next-auth/react';

type Step = 1 | 2 | 3 | 4;

const BUSINESS_TYPES = [
  { value: 'sole', icon: '👤', label: 'Sole Proprietor' },
  { value: 'smc', icon: '🏢', label: 'SMC / Partnership' },
  { value: 'corp', icon: '🏦', label: 'Corporation' },
];

const INDUSTRIES = [
  { value: 'food', icon: '🍽️', label: 'Food & Beverage' },
  { value: 'retail', icon: '🛍️', label: 'Retail / Trading' },
  { value: 'services', icon: '✂️', label: 'Services' },
  { value: 'health', icon: '🏥', label: 'Health & Wellness' },
  { value: 'logistics', icon: '🚚', label: 'Logistics' },
  { value: 'other', icon: '💼', label: 'Other' },
];

const TEAM_SIZES = [
  { value: '1', icon: '1️⃣', label: 'Just Me' },
  { value: '2-5', icon: '👥', label: '2–5 people' },
  { value: '6-15', icon: '👨‍👩‍👧‍👦', label: '6–15 people' },
  { value: '16-50', icon: '🏢', label: '16–50 people' },
  { value: '50+', icon: '🌐', label: '50+ people' },
];

const SOURCES = [
  { value: 'google', icon: '🔍', label: 'Google Search' },
  { value: 'social', icon: '📱', label: 'Social Media' },
  { value: 'referral', icon: '🤝', label: 'Referral' },
  { value: 'event', icon: '🎪', label: 'Event / Expo' },
  { value: 'wom', icon: '💬', label: 'Word of Mouth' },
  { value: 'other', icon: '✨', label: 'Other' },
];

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Step 1 — Account
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Step 2 — Business
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [industry, setIndustry] = useState('');

  // Step 3 — Team
  const [teamSize, setTeamSize] = useState('');
  const [source, setSource] = useState('');

  async function handleStep1(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setError('');
    setStep(2);
  }

  async function handleStep2(e: React.FormEvent) {
    e.preventDefault();
    if (!businessType || !industry) { setError('Please select your business type and industry.'); return; }
    setError('');
    setStep(3);
  }

  async function handleStep3(e: React.FormEvent) {
    e.preventDefault();
    if (!teamSize || !source) { setError('Please complete all selections.'); return; }
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, businessName, businessType, industry, teamSize, source }),
      });

      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Registration failed'); setLoading(false); return; }

      // Auto sign-in
      await signIn('credentials', { email, password, redirect: false });
      setStep(4);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const stepLabels = ['Account', 'Business', 'Details', 'Done'];

  return (
    <div className="auth-page">
      <nav className="nav">
        <Link href="/" className="nav-logo">
          <div className="nav-mark">
            <div className="nav-brain" />
            <div className="nav-circuit" />
          </div>
          <div className="nav-wordmark">
            <span className="nav-word-main">TURON</span>
            <span className="nav-word-sub">Solutions Provider</span>
          </div>
        </Link>
      </nav>

      <div className="auth-body" style={{ paddingTop: '5rem' }}>
        <div className="auth-card" style={{ maxWidth: 540 }}>

          {/* Step indicators */}
          <div className="auth-steps">
            {[1, 2, 3, 4].map(s => (
              <div
                key={s}
                className={`step-dot ${s === step ? 'active' : s < step ? 'done' : ''}`}
              />
            ))}
            <span className="step-label">{stepLabels[step - 1]}</span>
          </div>

          {/* Step 1 — Account credentials */}
          {step === 1 && (
            <>
              <h1 className="auth-title">Create your account</h1>
              <p className="auth-sub">Join thousands of Philippine businesses using Turon Solutions.</p>
              <form onSubmit={handleStep1}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input className="form-input" type="text" placeholder="Juan Dela Cruz" value={name} onChange={e => setName(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input className="form-input" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input className="form-input" type="password" placeholder="Minimum 8 characters" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} />
                </div>
                {error && <p className="form-error" style={{ marginBottom: '.75rem' }}>{error}</p>}
                <button type="submit" className="form-submit">Continue →</button>
              </form>
              <p className="form-footer">Already have an account? <Link href="/login">Sign in</Link></p>
            </>
          )}

          {/* Step 2 — Business info */}
          {step === 2 && (
            <>
              <button className="back-btn" onClick={() => setStep(1)}>← Back</button>
              <h1 className="auth-title">Tell us about your business</h1>
              <p className="auth-sub">We&apos;ll personalise your experience based on your business profile.</p>
              <form onSubmit={handleStep2}>
                <div className="form-group">
                  <label className="form-label">Business Name</label>
                  <input className="form-input" type="text" placeholder="Your Business Name" value={businessName} onChange={e => setBusinessName(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Business Type</label>
                  <div className="option-grid cols3">
                    {BUSINESS_TYPES.map(bt => (
                      <button key={bt.value} type="button" className={`opt-btn${businessType === bt.value ? ' sel' : ''}`} onClick={() => setBusinessType(bt.value)}>
                        <span className="opt-icon">{bt.icon}</span>
                        <span className="opt-label">{bt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Industry</label>
                  <div className="option-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
                    {INDUSTRIES.map(ind => (
                      <button key={ind.value} type="button" className={`opt-btn${industry === ind.value ? ' sel' : ''}`} onClick={() => setIndustry(ind.value)}>
                        <span className="opt-icon">{ind.icon}</span>
                        <span className="opt-label">{ind.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
                {error && <p className="form-error" style={{ marginBottom: '.75rem' }}>{error}</p>}
                <button type="submit" className="form-submit">Continue →</button>
              </form>
            </>
          )}

          {/* Step 3 — Team & source */}
          {step === 3 && (
            <>
              <button className="back-btn" onClick={() => setStep(2)}>← Back</button>
              <h1 className="auth-title">Almost there!</h1>
              <p className="auth-sub">Just a couple more details to set up your account perfectly.</p>
              <form onSubmit={handleStep3}>
                <div className="form-group">
                  <label className="form-label">Team Size</label>
                  <div className="option-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
                    {TEAM_SIZES.map(ts => (
                      <button key={ts.value} type="button" className={`opt-btn${teamSize === ts.value ? ' sel' : ''}`} onClick={() => setTeamSize(ts.value)}>
                        <span className="opt-icon">{ts.icon}</span>
                        <span className="opt-label">{ts.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">How did you hear about us?</label>
                  <div className="option-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
                    {SOURCES.map(s => (
                      <button key={s.value} type="button" className={`opt-btn${source === s.value ? ' sel' : ''}`} onClick={() => setSource(s.value)}>
                        <span className="opt-icon">{s.icon}</span>
                        <span className="opt-label">{s.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
                {error && <p className="form-error" style={{ marginBottom: '.75rem' }}>{error}</p>}
                <button type="submit" className="form-submit" disabled={loading}>
                  {loading ? 'Creating account...' : 'Create Account →'}
                </button>
              </form>
            </>
          )}

          {/* Step 4 — Success */}
          {step === 4 && (
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              <div className="success-icon">✓</div>
              <h1 className="auth-title" style={{ textAlign: 'center' }}>Account Created!</h1>
              <p className="auth-sub" style={{ textAlign: 'center', maxWidth: '100%' }}>
                Welcome to Turon Solutions, {name.split(' ')[0]}! Your account is ready.
                Start with our free Services Networks or upgrade for AI Agency tools.
              </p>
              <button className="form-submit" onClick={() => router.push('/dashboard')} style={{ marginTop: '1.5rem' }}>
                Go to Dashboard →
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
