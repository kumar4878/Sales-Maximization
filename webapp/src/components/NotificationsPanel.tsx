import { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { Notification } from '../data/mockData';
import { Bell, AlertTriangle, CheckCircle, Info, ListTodo, X } from 'lucide-react';
import './Notifications.css';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function NotificationsPanel({ isOpen, onClose }: Props) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      api.getNotifications().then(data => {
        setNotifications(data);
        setLoading(false);
      });
    }
  }, [isOpen]);

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const getIcon = (type: string) => {
    const map: Record<string, React.ReactNode> = {
      alert: <AlertTriangle size={18} className="notif-icon-alert" />,
      task: <ListTodo size={18} className="notif-icon-task" />,
      info: <Info size={18} className="notif-icon-info" />,
      success: <CheckCircle size={18} className="notif-icon-success" />,
    };
    return map[type] || map['info'];
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  if (!isOpen) return null;

  return (
    <div className="notif-overlay" onClick={onClose}>
      <div className="notif-panel animate-slide-in" onClick={e => e.stopPropagation()}>
        <div className="notif-header">
          <h3><Bell size={18} /> Notifications</h3>
          <div className="notif-header-right">
            {unreadCount > 0 && <span className="unread-badge">{unreadCount} new</span>}
            <button className="close-btn" onClick={onClose}><X size={18} /></button>
          </div>
        </div>

        <div className="notif-list">
          {loading ? (
            <div className="notif-loading"><div className="spinner"></div></div>
          ) : (
            notifications.map(n => (
              <div key={n.id} className={`notif-item ${n.read ? '' : 'unread'}`} onClick={() => markAsRead(n.id)}>
                <div className="notif-icon-wrap">{getIcon(n.type)}</div>
                <div className="notif-content">
                  <h4>{n.title}</h4>
                  <p>{n.message}</p>
                  <span className="notif-time">{formatTime(n.timestamp)}</span>
                </div>
                {!n.read && <div className="unread-dot"></div>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function formatTime(timestamp: string): string {
  const now = new Date('2026-04-11T18:30:00');
  const t = new Date(timestamp);
  const diffMs = now.getTime() - t.getTime();
  const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
  if (diffHrs < 1) return 'Just now';
  if (diffHrs < 24) return `${diffHrs}h ago`;
  const diffDays = Math.floor(diffHrs / 24);
  return `${diffDays}d ago`;
}
