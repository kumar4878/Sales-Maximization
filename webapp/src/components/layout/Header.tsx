import { useState } from 'react';
import { Bell, Search, User } from 'lucide-react';
import { NotificationsPanel } from '../NotificationsPanel';
import './Header.css';

export function Header() {
  const [showNotifs, setShowNotifs] = useState(false);

  return (
    <>
      <header className="app-header">
        <div className="header-search">
          <Search className="search-icon" size={20} />
          <input type="text" placeholder="Search orders, distributors, SKUs..." />
        </div>
        
        <div className="header-actions">
          <button className="icon-btn" aria-label="Notifications" onClick={() => setShowNotifs(true)}>
            <Bell size={20} />
            <span className="badge">3</span>
          </button>
          <div className="user-profile">
            <div className="avatar">
              <User size={20} />
            </div>
            <div className="user-info">
              <span className="user-name">Admin User</span>
              <span className="user-role">Territory Manager</span>
            </div>
          </div>
        </div>
      </header>
      <NotificationsPanel isOpen={showNotifs} onClose={() => setShowNotifs(false)} />
    </>
  );
}
