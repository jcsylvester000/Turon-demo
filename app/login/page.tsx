'use client';
import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError('Invalid email or password. Please try again.');
      return;
    }

    // Determine redirect based on role — fetch session
    const res = await fetch('/api/auth/session');
    const session = await res.json();
    if (session?.user?.role === 'ADMIN') {
      router.push('/admin');
    } else {
      router.push('/dashboard');
    }
  }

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
        <div className="auth-card">
          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-sub">Sign in to your Turon Solutions account to access your AI tools and partner networks.</p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>

            {error && <p className="form-error" style={{ marginBottom: '.75rem' }}>{error}</p>}

            <button type="submit" className="form-submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="form-footer" style={{ marginTop: '1.25rem' }}>
            Don&apos;t have an account? <Link href="/register">Create one free</Link>
          </p>

        </div>
      </div>
    </div>
  );
}
