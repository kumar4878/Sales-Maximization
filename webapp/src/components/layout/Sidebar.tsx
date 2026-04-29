import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ShoppingCart, Users, Gift, Settings, TrendingUp, MapPinned, AlertTriangle, BarChart3, Handshake } from 'lucide-react';
import './Sidebar.css';

export function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <div className="logo-mark">
            <TrendingUp size={20} />
          </div>
          <div className="logo-text">
            <h2>Agro SMT</h2>
            <span className="logo-sub">Sales Maximizer</span>
          </div>
        </div>
      </div>
      
      <nav className="sidebar-nav">
        <p className="nav-group-label">Analytics</p>
        <ul className="nav-list">
          <li>
            <NavLink to="/" end className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              <LayoutDashboard size={19} />
              <span>Dashboard</span>
            </NavLink>
          </li>
        </ul>

        <p className="nav-group-label">Commerce</p>
        <ul className="nav-list">
          <li>
            <NavLink to="/orders" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              <ShoppingCart size={19} />
              <span>Orders</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/distributors" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              <Users size={19} />
              <span>Distributors</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/schemes" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              <Gift size={19} />
              <span>Schemes</span>
            </NavLink>
          </li>
        </ul>

        <p className="nav-group-label">Field Operations</p>
        <ul className="nav-list">
          <li>
            <NavLink to="/field-team" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              <MapPinned size={19} />
              <span>Field Team</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/escalations" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              <AlertTriangle size={19} />
              <span>Escalations</span>
            </NavLink>
          </li>
        </ul>

        <p className="nav-group-label">Collaboration</p>
        <ul className="nav-list">
          <li>
            <NavLink to="/jbp" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              <Handshake size={19} />
              <span>JBP Workspace</span>
            </NavLink>
          </li>
        </ul>

        <p className="nav-group-label">Reports</p>
        <ul className="nav-list">
          <li>
            <NavLink to="/reports" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              <BarChart3 size={19} />
              <span>Reports</span>
            </NavLink>
          </li>
        </ul>
      </nav>

      <div className="sidebar-footer">
        <NavLink to="/settings" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
          <Settings size={19} />
          <span>Settings</span>
        </NavLink>
      </div>
    </aside>
  );
}
