'use client';

/**
 * Pipeline Hub — Account & Plan view (ported from renderAccount()).
 *
 * Plan changes deliberately do NOT use the prototype's instant changePlan():
 * the Hub maps 1:1 onto the app's real subscription (FREE→Free, STARTER→Basic,
 * GROWTH→Premium), so upgrades route to the existing GCash payment-proof +
 * admin-approval flow at /dashboard/upgrade.
 */

import Link from 'next/link';
import { useHub } from '@/context/HubContext';
import { TIER_ORDER, TIER_LABEL, TIER_LIMIT, type HubTier } from '@/lib/hub/data';

const PLAN_PRICE: Record<HubTier, string> = { free: '₱0', basic: '₱1,499', premium: '₱4,999' };
const PLAN_DESC: Record<HubTier, string> = {
  free: '3 requests/mo · 8 pipelines',
  basic: '20 requests/mo · 22 pipelines',
  premium: 'Unlimited · all 30 pipelines + early access',
};

export default function HubAccountPage() {
  const { userName, userEmail, tier, used, library } = useHub();
  const limit = TIER_LIMIT[tier];

  return (
    <div className="acct-grid">
      <div className="panel">
        <h3>Profile</h3>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 20 }}>
          <div className="avatar" style={{ width: 56, height: 56, fontSize: 22 }}>{userName.charAt(0).toUpperCase()}</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>{userName}</div>
            <div style={{ color: 'var(--hub-text-dim)', fontSize: 12.5 }}>{userEmail}</div>
          </div>
        </div>
        <div className="plan-row"><span style={{ color: 'var(--hub-text-dim)' }}>Current plan</span><span className={`badge badge-${tier}`}>{TIER_LABEL[tier]}</span></div>
        <div className="plan-row"><span style={{ color: 'var(--hub-text-dim)' }}>Monthly allocation</span><b>{limit === Infinity ? 'Unlimited' : limit + ' requests'}</b></div>
        <div className="plan-row"><span style={{ color: 'var(--hub-text-dim)' }}>Used this month</span><b>{used}</b></div>
        <div className="plan-row"><span style={{ color: 'var(--hub-text-dim)' }}>Library documents</span><b>{library.length}</b></div>
        <div className="plan-row"><span style={{ color: 'var(--hub-text-dim)' }}>Workspace</span><b>Turon Internal · Prototype</b></div>
      </div>

      <div className="panel">
        <h3>Change plan</h3>
        {(['free', 'basic', 'premium'] as HubTier[]).map(t => {
          const isCurrent = tier === t;
          const isUpgrade = TIER_ORDER[t] > TIER_ORDER[tier];
          return (
            <div className="plan-row" key={t}>
              <div>
                <b>{TIER_LABEL[t]}</b> <span style={{ color: 'var(--hub-text-dim)', fontSize: 12 }}>· {PLAN_PRICE[t]}/mo</span>
                <div style={{ fontSize: 11.5, color: 'var(--hub-text-dim)', marginTop: 2 }}>{PLAN_DESC[t]}</div>
              </div>
              {isCurrent ? (
                <span className="badge badge-green">Current</span>
              ) : (
                <Link href="/dashboard/upgrade" className={`btn ${isUpgrade ? 'btn-primary' : 'btn-ghost'} btn-sm`}>
                  {isUpgrade ? 'Upgrade' : 'Switch'}
                </Link>
              )}
            </div>
          );
        })}
        <div className="tip-box" style={{ marginTop: 16 }}>
          Plan changes are handled by the main Turon subscription flow — payment proof upload and admin approval.
          Your Hub access updates automatically when the subscription changes (Free → Free, Starter → Basic, Growth → Premium).
        </div>
      </div>
    </div>
  );
}
