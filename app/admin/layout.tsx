'use client';
import { useSession, signOut } from 'next-auth/react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const NAV = [
  { href: '/admin', icon: '📊', label: 'Dashboard', exact: true },
  { href: '/admin/users', icon: '👥', label: 'Users & Subscriptions' },
  { href: '/admin/payments', icon: '💳', label: 'Payments' },
  { href: '/admin/qr-codes', icon: '📷', label: 'QR Codes' },
  { href: '/admin/operators', icon: '📍', label: 'ACT Aircon Operators' },
  { href: '/admin/documents', icon: '📄', label: 'Document Requests' },
  { href: '/admin/network', icon: '🔗', label: 'Network Requests' },
  { href: '/admin/audit', icon: '🔍', label: 'Audit Log' },
  { href: '/admin/analytics', icon: '📈', label: 'Analytics' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') { router.push('/login'); return; }
    if (status === 'authenticated' && (session?.user as any)?.role !== 'ADMIN') {
      router.push('/dashboard');
    }
  }, [status, session, router]);

  // Close drawer on route change
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  // Lock body scroll when open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  if (status === 'loading') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--black)' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!session || (session.user as any)?.role !== 'ADMIN') return null;

  function isActive(href: string, exact?: boolean) {
    return exact ? pathname === href : pathname.startsWith(href);
  }

  const initials = session.user?.name?.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase() || 'A';

  return (
    <div style={{ background: 'var(--black)', minHeight: '100vh' }}>
      <nav className="nav" style={{ borderBottomColor: 'rgba(239,68,68,.2)' }}>
        <Link href="/admin" className="nav-logo">
          <div className="nav-mark" style={{ borderColor: '#ef4444' }}>
            <div className="nav-brain" style={{ borderColor: 'rgba(239,68,68,.5)' }} />
            <div className="nav-circuit" style={{ borderColor: '#ef4444' }} />
          </div>
          <div className="nav-wordmark">
            <span className="nav-word-main">TURON</span>
            <span className="nav-word-sub" style={{ color: 'rgba(239,68,68,.7)' }}>Admin Console</span>
          </div>
        </Link>
        <div className="nav-user-pill">
          <span className="chip red">ADMIN</span>
          <div className="nav-avatar" style={{ background: 'rgba(239,68,68,.15)', borderColor: '#ef4444' }}>
            {initials}
          </div>
          <span className="nav-username-label" style={{ fontSize: '.8rem', color: 'var(--g2)' }}>{session.user?.name}</span>
        </div>

        {/* Hamburger — mobile only */}
        <button
          className="hamburger-btn hamburger-btn-red"
          onClick={() => setMenuOpen(o => !o)}
          aria-label="Toggle admin menu"
        >
          <span className={`hb-line hb-line-red${menuOpen ? ' open' : ''}`} />
          <span className={`hb-line hb-line-red${menuOpen ? ' open' : ''}`} />
          <span className={`hb-line hb-line-red${menuOpen ? ' open' : ''}`} />
        </button>
      </nav>

      {/* Desktop Sidebar */}
      <aside className="sidebar">
        <div className="sb-label">Admin Menu</div>
        {NAV.map(item => (
          <Link key={item.href} href={item.href} style={{ textDecoration: 'none' }}>
            <div className={`admin-nav-item${isActive(item.href, item.exact) ? ' active' : ''}`}>
              <span style={{ fontSize: '.95rem' }}>{item.icon}</span>
              <span>{item.label}</span>
            </div>
          </Link>
        ))}

        <div style={{ marginTop: 'auto' }}>
          <div className="divider" style={{ margin: '0' }} />
          <Link href="/dashboard" style={{ textDecoration: 'none' }}>
            <div className="admin-nav-item" style={{ fontSize: '.75rem', color: 'var(--g4)' }}>
              <span>↗</span><span>User View</span>
            </div>
          </Link>
          <div className="sb-user">
            <div className="sb-name">{session.user?.name}</div>
            <div className="sb-email">{session.user?.email}</div>
            <button className="sb-logout" onClick={() => signOut({ callbackUrl: '/login' })}>Sign Out</button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="mobile-drawer-overlay" onClick={() => setMenuOpen(false)}>
          <aside
            className="mobile-drawer mobile-drawer-admin"
            onClick={e => e.stopPropagation()}
          >
            {/* Drawer header */}
            <div className="mobile-drawer-header" style={{ borderBottomColor: 'rgba(239,68,68,.2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
                <div className="nav-mark" style={{ borderColor: '#ef4444', width: 28, height: 28 }}>
                  <div className="nav-brain" style={{ borderColor: 'rgba(239,68,68,.5)' }} />
                  <div className="nav-circuit" style={{ borderColor: '#ef4444' }} />
                </div>
                <div className="nav-wordmark">
                  <span className="nav-word-main">TURON</span>
                  <span className="nav-word-sub" style={{ color: 'rgba(239,68,68,.7)' }}>Admin Console</span>
                </div>
              </div>
              <button className="mobile-drawer-close" onClick={() => setMenuOpen(false)}>✕</button>
            </div>

            {/* Admin badge strip */}
            <div className="mobile-drawer-user">
              <div className="nav-avatar" style={{ width: 38, height: 38, fontSize: '.85rem', background: 'rgba(239,68,68,.15)', borderColor: '#ef4444' }}>
                {initials}
              </div>
              <div>
                <div style={{ fontSize: '.85rem', fontWeight: 600, color: 'var(--white)' }}>{session.user?.name}</div>
                <div style={{ marginTop: 3 }}><span className="chip red">ADMIN</span></div>
              </div>
            </div>

            <div className="divider" style={{ margin: '0' }} />

            <div className="sb-label">Admin Menu</div>
            {NAV.map(item => (
              <Link key={item.href} href={item.href} style={{ textDecoration: 'none' }} onClick={() => setMenuOpen(false)}>
                <div className={`admin-nav-item${isActive(item.href, item.exact) ? ' active' : ''}`} style={{ padding: '.8rem 1.4rem', fontSize: '.9rem' }}>
                  <span style={{ fontSize: '1.05rem' }}>{item.icon}</span>
                  <span>{item.label}</span>
                </div>
              </Link>
            ))}

            <div style={{ marginTop: 'auto' }}>
              <div className="divider" style={{ margin: '0' }} />
              <Link href="/dashboard" style={{ textDecoration: 'none' }} onClick={() => setMenuOpen(false)}>
                <div className="admin-nav-item" style={{ fontSize: '.8rem', color: 'var(--g4)' }}>
                  <span>↗</span><span>User View</span>
                </div>
              </Link>
              <div className="sb-user">
                <div className="sb-name">{session.user?.name}</div>
                <div className="sb-email">{session.user?.email}</div>
                <button className="sb-logout" onClick={() => signOut({ callbackUrl: '/login' })}>Sign Out</button>
              </div>
            </div>
          </aside>
        </div>
      )}

      <main className="dash-main" style={{ paddingTop: '5rem' }}>
        {children}
      </main>
    </div>
  );
}
