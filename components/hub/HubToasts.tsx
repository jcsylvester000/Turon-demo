'use client';

/** Bottom-right toast stack for the Pipeline Hub (ported from the prototype's toast()). */

import { useHub } from '@/context/HubContext';

export default function HubToasts() {
  const { toasts } = useHub();
  if (!toasts.length) return null;

  return (
    <div className="hub-toast-stack">
      {toasts.map(t => (
        <div key={t.id} className="hub-toast">
          <span style={{ color: 'var(--hub-accent)' }}>✦</span> {t.msg}
        </div>
      ))}
    </div>
  );
}
