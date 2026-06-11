'use client';
import { useSession, signOut } from 'next-auth/react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ProfileProvider, useProfile } from '@/context/ProfileContext';

const NAV_ITEMS = [
  { href: '/dashboard', icon: '⬛', label: 'Overview', exact: true },
  { href: '/dashboard/ai-agency', icon: '🤖', label: 'AI Agency' },
  { href: '/hub', icon: '✦', label: 'Pipeline Hub' },
  { href: '/dashboard/networks', icon: '🔗', label: 'Services Networks' },
  { href: '/dashboard/notifications', icon: '🔔', label: 'Notifications' },
  { href: '/dashboard/upgrade', icon: '⬆️', label: 'Upgrade Plan' },
  { href: '/dashboard/profile', icon: '👤', label: 'Profile' },
];

function DashboardShell({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const { tier } = useProfile();
  const pathname = usePathname();
  const router = useRouter();
  const [unread, setUnread] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login');
  }, [status, router]);

  useEffect(() => {
    fetch('/api/user/notifications')
      .then(r => r.json())
      .then(d => setUnread((d.notifications || []).filter((n: any) => !n.read).length))
      .catch(() => {});
  }, [pathname]);

  // Close mobile menu on route change
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  // Prevent body scroll when menu is open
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

  if (!session) return null;

  const user = session.user as any;
  const initials = user.name?.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase() || 'U';

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  }

  const SidebarContent = ({ onClose }: { onClose?: () => void }) => (
    <>
      <div className="sb-label">Main Menu</div>
      {NAV_ITEMS.map(item => {
        const active = isActive(item.href, item.exact);
        const isNotif = item.href === '/dashboard/notifications';
        return (
          <Link key={item.href} href={item.href} style={{ textDecoration: 'none' }} onClick={onClose}>
            <div className={`sb-item${active ? ' active' : ''}`}>
              <span className="sb-icon">{item.icon}</span>
              <span>{item.label}</span>
              {isNotif && unread > 0 && (
                <span className="sb-badge">{unread}</span>
              )}
            </div>
          </Link>
        );
      })}
      <div className="sb-user">
        <div className="sb-name">{user.name}</div>
        <div className="sb-email">{user.email}</div>
        <button className="sb-logout" onClick={() => signOut({ callbackUrl: '/login' })}>
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div style={{ background: 'var(--black)', minHeight: '100vh' }}>
      {/* Top Nav */}
      <nav className="nav">
        <Link href="/dashboard" className="nav-logo">
          <div className="nav-mark">
            <div className="nav-brain" />
            <div className="nav-circuit" />
          </div>
          <div className="nav-wordmark">
            <span className="nav-word-main">TURON</span>
            <span className="nav-word-sub">Solutions Provider</span>
          </div>
        </Link>

        <div className="nav-user-pill">
          <span className={`tier-badge sm ${tier.toLowerCase()}`}>{tier}</span>
          <div className="nav-avatar">{initials}</div>
          <span className="nav-username-label">{user.name}</span>
        </div>

        {/* Hamburger — mobile only */}
        <button
          className="hamburger-btn"
          onClick={() => setMenuOpen(o => !o)}
          aria-label="Toggle menu"
        >
          <span className={`hb-line${menuOpen ? ' open' : ''}`} />
          <span className={`hb-line${menuOpen ? ' open' : ''}`} />
          <span className={`hb-line${menuOpen ? ' open' : ''}`} />
        </button>
      </nav>

      {/* Desktop Sidebar */}
      <aside className="sidebar">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="mobile-drawer-overlay" onClick={() => setMenuOpen(false)}>
          <aside className="mobile-drawer" onClick={e => e.stopPropagation()}>
            {/* Drawer header */}
            <div className="mobile-drawer-header">
              <div className="nav-logo" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '.75rem' }}>
                <div className="nav-mark">
                  <div className="nav-brain" />
                  <div className="nav-circuit" />
                </div>
                <div className="nav-wordmark">
                  <span className="nav-word-main">TURON</span>
                  <span className="nav-word-sub">Solutions Provider</span>
                </div>
              </div>
              <button className="mobile-drawer-close" onClick={() => setMenuOpen(false)} aria-label="Close menu">✕</button>
            </div>

            {/* User info strip */}
            <div className="mobile-drawer-user">
              <div className="nav-avatar" style={{ width: 38, height: 38, fontSize: '.85rem' }}>{initials}</div>
              <div>
                <div style={{ fontSize: '.85rem', fontWeight: 600, color: 'var(--white)' }}>{user.name}</div>
                <div style={{ fontSize: '.7rem', color: 'var(--g3)', marginTop: 2 }}>
                  <span className={`tier-badge sm ${tier.toLowerCase()}`}>{tier}</span>
                </div>
              </div>
            </div>

            <div className="divider" style={{ margin: '0' }} />

            <div className="sb-label">Main Menu</div>
            {NAV_ITEMS.map(item => {
              const active = isActive(item.href, item.exact);
              const isNotif = item.href === '/dashboard/notifications';
              return (
                <Link key={item.href} href={item.href} style={{ textDecoration: 'none' }} onClick={() => setMenuOpen(false)}>
                  <div className={`sb-item${active ? ' active' : ''}`} style={{ padding: '.8rem 1.4rem', fontSize: '.9rem' }}>
                    <span className="sb-icon" style={{ fontSize: '1.05rem' }}>{item.icon}</span>
                    <span>{item.label}</span>
                    {isNotif && unread > 0 && (
                      <span className="sb-badge">{unread}</span>
                    )}
                  </div>
                </Link>
              );
            })}

            <div style={{ marginTop: 'auto' }}>
              <div className="divider" style={{ margin: '0' }} />
              <div className="sb-user">
                <div className="sb-name">{user.name}</div>
                <div className="sb-email">{user.email}</div>
                <button className="sb-logout" onClick={() => signOut({ callbackUrl: '/login' })}>
                  Sign Out
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main content */}
      <main className="dash-main" style={{ paddingTop: '5rem' }}>
        {children}
      </main>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProfileProvider>
      <DashboardShell>{children}</DashboardShell>
    </ProfileProvider>
  );
}
