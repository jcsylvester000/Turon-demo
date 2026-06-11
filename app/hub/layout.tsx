'use client';

/**
 * Turon Pipeline Hub — app shell (separate area from /dashboard).
 * Shares only authentication with the main app; carries its own Turon-themed (black/blue)
 * design system (hub.css), sidebar, topbar and in-memory state (HubProvider).
 */

import './hub.css';
import { useSession, signOut } from 'next-auth/react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect } from 'react';
import { HubProvider, useHub, TIER_LABEL } from '@/context/HubContext';
import HubToasts from '@/components/hub/HubToasts';

const NAV_SECTIONS: { label: string; items: { href: string; icon: string; label: string; exact?: boolean }[] }[] = [
  {
    label: 'Workspace',
    items: [
      { href: '/hub', icon: '⌂', label: 'Dashboard', exact: true },
      { href: '/hub/marketplace', icon: '🛒', label: 'Marketplace' },
      { href: '/hub/library', icon: '📁', label: 'My Library' },
      { href: '/hub/requests', icon: '⏱', label: 'Requests' },
    ],
  },
  {
    label: 'Discover',
    items: [
      { href: '/hub/news', icon: '📰', label: 'News & Upcoming' },
      { href: '/hub/account', icon: '⚙', label: 'Account & Plan' },
    ],
  },
];

const TITLES: Record<string, string> = {
  '/hub': 'Dashboard',
  '/hub/marketplace': 'Pipeline Marketplace',
  '/hub/library': 'My Library',
  '/hub/requests': 'Request Queue',
  '/hub/news': 'News & Upcoming Pipelines',
  '/hub/account': 'Account & Plan',
};

function HubShell({ children }: { children: React.ReactNode }) {
  const { userName, tier, quotaLabel } = useHub();
  const pathname = usePathname();

  return (
    <div className="hub-app">
      <aside className="hub-sidebar">
        <div className="logo">
          <div className="mark">✦</div>
          <span>TURON</span>
        </div>
        {NAV_SECTIONS.map(section => (
          <div key={section.label}>
            <div className="nav-label">{section.label}</div>
            {section.items.map(item => {
              const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
              return (
                <Link key={item.href} href={item.href} className={`nav-item${active ? ' active' : ''}`}>
                  <span className="ico">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
        <div className="nav-spacer" />
        <div className="user-chip">
          <div className="avatar">{userName.charAt(0).toUpperCase()}</div>
          <div className="uc-text">
            <div className="uc-name">{userName}</div>
            <div className="uc-tier">{TIER_LABEL[tier]} plan</div>
          </div>
        </div>
        <Link href="/dashboard" className="nav-item" style={{ marginTop: 8 }}>
          <span className="ico">⬅</span>
          <span>Main dashboard</span>
        </Link>
        <button className="nav-item" onClick={() => signOut({ callbackUrl: '/' })}>
          <span className="ico">↩</span>
          <span>Sign out</span>
        </button>
      </aside>

      <div className="main">
        <div className="topbar">
          <h2>{TITLES[pathname] ?? 'Pipeline Hub'}</h2>
          <div className="topbar-right">
            <div className="token-pill"><span>⚡</span><span>{quotaLabel}</span></div>
            <Link href="/hub/marketplace" className="btn btn-primary btn-sm">+ New request</Link>
          </div>
        </div>
        <div className="content">{children}</div>
      </div>

      <HubToasts />
    </div>
  );
}

export default function HubLayout({ children }: { children: React.ReactNode }) {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login');
  }, [status, router]);

  if (status === 'loading') {
    return (
      <div className="hub-app" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="hub-spinner" />
      </div>
    );
  }

  if (status === 'unauthenticated') return null;

  return (
    <>
      <HubProvider>
        <HubShell>{children}</HubShell>
      </HubProvider>
    </>
  );
}
