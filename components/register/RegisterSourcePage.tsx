'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signIn } from 'next-auth/react';

/* ─── Copy Config ─────────────────────────────────────────────────── */
interface CopyConfig {
  eyebrow: string;
  headline: string;
  sub: string;
  features: string[];
  stat: { val: string; desc: string };
  ctaLabel: string;
}

const COPY_CONFIG: Record<string, CopyConfig> = {
  solutions: {
    eyebrow: 'Your All-in-One Business Partner',
    headline: 'Build, automate, and grow your business — without the difficulty.',
    sub: "Running a business shouldn't be this hard. Get every AI-powered tool you need to streamline operations, understand your market, and scale — all in one place.",
    features: [
      'Process Documentation & Workflow Optimization',
      'Business & Market Intelligence',
      'AI-Powered Customer Support',
      'End-to-End Business Automation',
      'Agency Platform — Tools on Demand',
    ],
    stat: { val: '1.1M+', desc: 'Philippine SMEs we can serve' },
    ctaLabel: 'Explore Solutions',
  },
  workflow: {
    eyebrow: 'Process Documentation & Workflow Optimization',
    headline: "Stop letting your team guess what to do.",
    sub: "When there's no process, there's no consistency — and no growth. We'll document exactly how your business works and rebuild workflows so your team executes perfectly, every single day.",
    features: [
      'End-to-end process mapping & documentation',
      'Bottleneck identification & redesign',
      'Team structure & capacity assessment',
      'Automation pathway roadmap',
      'Quarterly review retainer available',
    ],
    stat: { val: '3×', desc: 'Faster team coordination after process redesign' },
    ctaLabel: 'Fix My Workflow',
  },
  market: {
    eyebrow: 'Business & Market Intelligence',
    headline: 'Understand exactly where your business stands in the market.',
    sub: "Stop guessing about your competition. We'll show you who your real competitors are, where the market gaps are, and how to position your business so customers choose you over everyone else.",
    features: [
      'Competitive mapping & analysis',
      'Blue ocean vs red ocean assessment',
      'TAM, SAM & SOM market sizing',
      'SWOT with priority weighting',
      'Customer segmentation & persona analysis',
    ],
    stat: { val: '₱28B', desc: 'PH SME market intelligence opportunity' },
    ctaLabel: 'Map My Market',
  },
  'ai-support': {
    eyebrow: 'AI-Powered Customer Support',
    headline: 'Never miss a customer message. Ever.',
    sub: "Your customers are messaging you 24/7 — on Facebook, email, and your website. We deploy AI agents trained on your products and pricing to respond instantly, every time, without adding headcount.",
    features: [
      'AI agents trained on your products & pricing',
      'Multi-channel: Facebook, email, website chat',
      'Smart escalation to human when needed',
      'Response quality management & tuning',
      'Retention-focused scripting & follow-ups',
    ],
    stat: { val: '24/7', desc: 'Customer support without adding headcount' },
    ctaLabel: 'Deploy AI Support',
  },
  automation: {
    eyebrow: 'End-to-End Business Automation',
    headline: 'Small tasks keep piling up. Let\'s clear them.',
    sub: "Manual admin, repetitive data entry, daily copy-paste workflows — they're eating your team's time. We automate all of it so your team focuses on real work that actually grows the business.",
    features: [
      'Full automation audit & process buildout',
      'AI decision-support integration',
      'Workflow-to-automation conversion',
      'Tool-agnostic — works with what you have',
      'Ongoing monitoring, debugging & expansion',
    ],
    stat: { val: '80%', desc: 'Reduction in manual admin tasks for active clients' },
    ctaLabel: 'Automate My Business',
  },
  waitlist: {
    eyebrow: 'Agency Platform — Tools on Demand',
    headline: 'Be first to access our new AI business tools.',
    sub: 'Our Agency Platform is launching soon — giving you direct, on-demand access to our full suite of AI business intelligence and automation tools. Register now for early access and email updates.',
    features: [
      'Modular tool access — pay only for what you use',
      'Personalized dashboard & usage history',
      'Ala carte and subscription tier access',
      'Agency operator license for multi-client use',
      'Upsell path to full-service engagements',
    ],
    stat: { val: 'V·5', desc: 'The platform that turns Turon into software' },
    ctaLabel: 'Join Waitlist',
  },
};

const DEFAULT_COPY = COPY_CONFIG.solutions;

/* ─── Form data ───────────────────────────────────────────────────── */
const BUSINESS_TYPES = [
  { value: 'sole', icon: '👤', label: 'Sole Proprietor' },
  { value: 'smc',  icon: '🏢', label: 'SMC / Partnership' },
  { value: 'corp', icon: '🏦', label: 'Corporation' },
];

const INDUSTRIES = [
  { value: 'food',      icon: '🍽️', label: 'Food & Beverage' },
  { value: 'retail',    icon: '🛍️', label: 'Retail / Trading' },
  { value: 'services',  icon: '✂️', label: 'Services' },
  { value: 'health',    icon: '🏥', label: 'Health & Wellness' },
  { value: 'logistics', icon: '🚚', label: 'Logistics' },
  { value: 'other',     icon: '💼', label: 'Other' },
];

const TEAM_SIZES = [
  { value: '1',     icon: '1️⃣',        label: 'Just Me' },
  { value: '2-5',   icon: '👥',         label: '2–5 people' },
  { value: '6-15',  icon: '👨‍👩‍👧‍👦', label: '6–15 people' },
  { value: '16-50', icon: '🏢',         label: '16–50 people' },
  { value: '50+',   icon: '🌐',         label: '50+ people' },
];

/* ─── Component ───────────────────────────────────────────────────── */
export default function RegisterSourcePage({ source }: { source: string }) {
  const router = useRouter();
  const copy   = COPY_CONFIG[source] ?? DEFAULT_COPY;
  const ctaSource = `cta-${source}`;

  type Step = 1 | 2 | 3 | 4;
  const [step,     setStep]     = useState<Step>(1);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  // Step 1
  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');

  // Step 2
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [industry,     setIndustry]     = useState('');

  // Step 3
  const [teamSize, setTeamSize] = useState('');

  function handleStep1(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setError(''); setStep(2);
  }

  function handleStep2(e: React.FormEvent) {
    e.preventDefault();
    if (!businessType || !industry) { setError('Please select your business type and industry.'); return; }
    setError(''); setStep(3);
  }

  async function handleStep3(e: React.FormEvent) {
    e.preventDefault();
    if (!teamSize) { setError('Please select your team size.'); return; }
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name, email, password,
          businessName, businessType, industry,
          teamSize, source: ctaSource,
        }),
      });

      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Registration failed'); setLoading(false); return; }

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
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--black)' }}>

      {/* ── Left Panel ─────────────────────────────────────────────── */}
      <div style={{
        width: '44%', minWidth: 340, display: 'flex', flexDirection: 'column',
        background: 'linear-gradient(160deg, #050a14 0%, #07111f 60%, #040d1a 100%)',
        borderRight: '1px solid rgba(59,130,246,.12)',
        padding: '2.5rem 3rem', position: 'relative', overflow: 'hidden',
      }} className="register-left-panel">

        {/* Ambient glow */}
        <div style={{
          position: 'absolute', top: -120, right: -80, width: 400, height: 400,
          background: 'radial-gradient(circle, rgba(59,130,246,.08) 0%, transparent 65%)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: 60, left: -60, width: 300, height: 300,
          background: 'radial-gradient(circle, rgba(59,130,246,.05) 0%, transparent 65%)',
          pointerEvents: 'none',
        }} />

        {/* Logo */}
        <Link href="/" className="nav-logo" style={{ textDecoration: 'none', marginBottom: '3rem', zIndex: 1 }}>
          <div className="nav-mark">
            <div className="nav-brain" />
            <div className="nav-circuit" />
          </div>
          <div className="nav-wordmark">
            <span className="nav-word-main">TURON</span>
            <span className="nav-word-sub">Solutions Provider</span>
          </div>
        </Link>

        {/* Copy */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', zIndex: 1 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '.45rem',
            marginBottom: '1.2rem',
          }}>
            <div style={{ width: 20, height: 1, background: 'var(--blue)' }} />
            <span style={{ fontSize: '.7rem', fontWeight: 600, letterSpacing: '.12em', color: 'var(--blue)', textTransform: 'uppercase' }}>
              {copy.eyebrow}
            </span>
          </div>

          <h2 style={{
            fontSize: 'clamp(1.4rem, 2.2vw, 2rem)', fontWeight: 700, lineHeight: 1.18,
            color: 'var(--white)', marginBottom: '1.2rem', letterSpacing: '-.02em',
          }}>
            {copy.headline}
          </h2>

          <p style={{
            fontSize: '.9rem', lineHeight: 1.65, color: 'rgba(244,246,251,.6)',
            marginBottom: '2rem', maxWidth: 400,
          }}>
            {copy.sub}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '.65rem', marginBottom: '2.5rem' }}>
            {copy.features.map((f, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '.65rem' }}>
                <span style={{
                  color: 'var(--blue)', fontSize: '.75rem', fontWeight: 700,
                  marginTop: '.15rem', flexShrink: 0,
                }}>›</span>
                <span style={{ fontSize: '.82rem', color: 'rgba(244,246,251,.7)', lineHeight: 1.45 }}>{f}</span>
              </div>
            ))}
          </div>

          <div style={{
            display: 'flex', alignItems: 'center', gap: '1rem',
            padding: '1rem 1.25rem',
            background: 'rgba(59,130,246,.06)',
            border: '1px solid rgba(59,130,246,.15)',
            borderRadius: 10,
          }}>
            <span style={{ fontSize: 'clamp(1.6rem,3vw,2.2rem)', fontWeight: 800, color: 'var(--blue)', letterSpacing: '-.03em' }}>
              {copy.stat.val}
            </span>
            <span style={{ fontSize: '.78rem', color: 'rgba(244,246,251,.5)', lineHeight: 1.4 }}>
              {copy.stat.desc}
            </span>
          </div>
        </div>

        {/* Bottom tag */}
        <div style={{ zIndex: 1, marginTop: '2rem' }}>
          <p style={{ fontSize: '.72rem', color: 'rgba(244,246,251,.28)', lineHeight: 1.5 }}>
            Turon Solutions Provider — Built for Philippine Small Business.<br />
            Free to start. No credit card required.
          </p>
        </div>
      </div>

      {/* ── Right Panel — Form ──────────────────────────────────────── */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', padding: '2.5rem 2rem', overflowY: 'auto',
      }}>
        <div style={{ width: '100%', maxWidth: 480 }}>

          {/* Step indicators */}
          <div className="auth-steps" style={{ marginBottom: '2rem' }}>
            {[1, 2, 3, 4].map(s => (
              <div key={s} className={`step-dot ${s === step ? 'active' : s < step ? 'done' : ''}`} />
            ))}
            <span className="step-label">{stepLabels[step - 1]}</span>
          </div>

          {/* Step 1 — Account */}
          {step === 1 && (
            <>
              <h1 className="auth-title">Create your account</h1>
              <p className="auth-sub">Join thousands of Philippine businesses using Turon Solutions.</p>
              <form onSubmit={handleStep1}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input className="form-input" type="text" placeholder="Juan Dela Cruz"
                    value={name} onChange={e => setName(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input className="form-input" type="email" placeholder="you@example.com"
                    value={email} onChange={e => setEmail(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input className="form-input" type="password" placeholder="Minimum 8 characters"
                    value={password} onChange={e => setPassword(e.target.value)} required minLength={8} />
                </div>
                {error && <p className="form-error" style={{ marginBottom: '.75rem' }}>{error}</p>}
                <button type="submit" className="form-submit">Continue →</button>
              </form>
              <p className="form-footer">Already have an account? <Link href="/login">Sign in</Link></p>
            </>
          )}

          {/* Step 2 — Business */}
          {step === 2 && (
            <>
              <button className="back-btn" onClick={() => setStep(1)}>← Back</button>
              <h1 className="auth-title">Tell us about your business</h1>
              <p className="auth-sub">We&apos;ll personalise your experience based on your business profile.</p>
              <form onSubmit={handleStep2}>
                <div className="form-group">
                  <label className="form-label">Business Name</label>
                  <input className="form-input" type="text" placeholder="Your Business Name"
                    value={businessName} onChange={e => setBusinessName(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Business Type</label>
                  <div className="option-grid cols3">
                    {BUSINESS_TYPES.map(bt => (
                      <button key={bt.value} type="button"
                        className={`opt-btn${businessType === bt.value ? ' sel' : ''}`}
                        onClick={() => setBusinessType(bt.value)}>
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
                      <button key={ind.value} type="button"
                        className={`opt-btn${industry === ind.value ? ' sel' : ''}`}
                        onClick={() => setIndustry(ind.value)}>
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

          {/* Step 3 — Team size */}
          {step === 3 && (
            <>
              <button className="back-btn" onClick={() => setStep(2)}>← Back</button>
              <h1 className="auth-title">Almost there!</h1>
              <p className="auth-sub">One last detail to personalise your account.</p>
              <form onSubmit={handleStep3}>
                <div className="form-group">
                  <label className="form-label">Team Size</label>
                  <div className="option-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
                    {TEAM_SIZES.map(ts => (
                      <button key={ts.value} type="button"
                        className={`opt-btn${teamSize === ts.value ? ' sel' : ''}`}
                        onClick={() => setTeamSize(ts.value)}>
                        <span className="opt-icon">{ts.icon}</span>
                        <span className="opt-label">{ts.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* CTA source tag */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '.6rem',
                  padding: '.65rem 1rem',
                  background: 'rgba(59,130,246,.06)',
                  border: '1px solid rgba(59,130,246,.14)',
                  borderRadius: 8, marginBottom: '1.25rem',
                }}>
                  <span style={{ fontSize: '.75rem', color: 'var(--blue)' }}>◈</span>
                  <span style={{ fontSize: '.78rem', color: 'rgba(244,246,251,.5)', lineHeight: 1.4 }}>
                    You&apos;re registering via <strong style={{ color: 'rgba(244,246,251,.7)' }}>{copy.ctaLabel}</strong>
                  </span>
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
              <button className="form-submit" onClick={() => router.push('/dashboard')}
                style={{ marginTop: '1.5rem' }}>
                Go to Dashboard →
              </button>
            </div>
          )}

        </div>
      </div>

      {/* Mobile-only styles */}
      <style>{`
        @media (max-width: 768px) {
          .register-left-panel { display: none !important; }
        }
      `}</style>

    </div>
  );
}
