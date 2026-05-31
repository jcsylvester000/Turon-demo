'use client';
import { useEffect, useState } from 'react';

interface Notif {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

const TYPE_ICONS: Record<string, string> = {
  UPGRADE: '⬆️', DOCUMENT: '📄', NETWORK: '🔗', INFO: 'ℹ️', EXPIRY: '⚠️',
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function NotificationsPage() {
  const [notifs, setNotifs] = useState<Notif[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    const res = await fetch('/api/user/notifications');
    const data = await res.json();
    setNotifs(data.notifications || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function markRead(id: string) {
    await fetch('/api/user/notifications', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }

  async function markAllRead() {
    await fetch('/api/user/notifications', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ readAll: true }) });
    setNotifs(prev => prev.map(n => ({ ...n, read: true })));
  }

  const unread = notifs.filter(n => !n.read).length;

  return (
    <>
      <div className="dash-header">
        <div className="dash-greeting">Notifications</div>
        <div className="dash-subline">{unread > 0 ? `${unread} unread` : 'All caught up'}</div>
      </div>

      <div className="content-section">
        <div className="section-header">
          <div>
            <div className="section-title">All Notifications</div>
            <div className="section-subtitle">{notifs.length} total</div>
          </div>
          {unread > 0 && (
            <button className="action-btn ghost" onClick={markAllRead}>Mark all read</button>
          )}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}><div className="spinner" /></div>
        ) : notifs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔔</div>
            <div className="empty-state-text">No notifications yet.</div>
          </div>
        ) : (
          <div style={{ marginTop: '.5rem' }}>
            {notifs.map(n => (
              <div
                key={n.id}
                className={`notif-item${!n.read ? ' unread' : ''}`}
                onClick={() => !n.read && markRead(n.id)}
              >
                <div style={{ fontSize: '1.1rem', flexShrink: 0, marginTop: '.1rem' }}>{TYPE_ICONS[n.type] || 'ℹ️'}</div>
                <div className="notif-body">
                  <div className="notif-title">{n.title}</div>
                  <div className="notif-msg">{n.message}</div>
                  <div className="notif-time">{timeAgo(n.createdAt)}</div>
                </div>
                {!n.read && (
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--blue)', flexShrink: 0, marginTop: '.4rem' }} />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
