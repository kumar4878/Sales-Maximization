import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import type { Order } from '../data/mockData';
import { Plus, Package, Clock, CheckCircle, Truck, XCircle } from 'lucide-react';
import './OrderList.css';

export function OrderList() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function load() {
      const data = await api.getOrders(statusFilter);
      setOrders(data);
      setLoading(false);
    }
    load();
  }, [statusFilter]);

  const getStatusConfig = (status: string) => {
    const map: Record<string, { icon: React.ReactNode; label: string; cls: string }> = {
      pending: { icon: <Clock size={14} />, label: 'Pending', cls: 'ord-pending' },
      confirmed: { icon: <CheckCircle size={14} />, label: 'Confirmed', cls: 'ord-confirmed' },
      dispatched: { icon: <Truck size={14} />, label: 'Dispatched', cls: 'ord-dispatched' },
      delivered: { icon: <Package size={14} />, label: 'Delivered', cls: 'ord-delivered' },
      cancelled: { icon: <XCircle size={14} />, label: 'Cancelled', cls: 'ord-cancelled' },
    };
    return map[status] || map['pending'];
  };

  const totalValue = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);

  if (loading) return <div className="dashboard-loading"><div className="spinner"></div><p>Loading orders...</p></div>;

  return (
    <div className="order-list-page animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Orders</h1>
          <p className="page-subtitle">{orders.length} orders • ₹{totalValue.toLocaleString()} total value</p>
        </div>
        <div className="header-actions-row">
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="filter-select">
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="dispatched">Dispatched</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button className="btn-primary create-order-btn" onClick={() => navigate('/orders/create')}>
            <Plus size={18} /> New Order
          </button>
        </div>
      </div>

      {/* Summary row */}
      <div className="order-summary-row">
        {['pending', 'confirmed', 'dispatched', 'delivered'].map(status => {
          const cfg = getStatusConfig(status);
          const count = orders.filter(o => o.status === status).length;
          return (
            <div key={status} className="order-summary-pill" onClick={() => setStatusFilter(status === statusFilter ? 'all' : status)}>
              {cfg.icon}
              <span className="pill-count">{count}</span>
              <span className="pill-label">{cfg.label}</span>
            </div>
          );
        })}
      </div>

      {/* Orders Table */}
      <div className="orders-table-card card">
        <table className="orders-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Date</th>
              <th>Distributor</th>
              <th>Items</th>
              <th>Value</th>
              <th>SMT Impact</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => {
              const sc = getStatusConfig(order.status);
              const smtRate = order.smtRecsShown > 0 ? Math.round((order.smtRecsAccepted / order.smtRecsShown) * 100) : 0;
              return (
                <tr key={order.id}>
                  <td className="td-order-id">{order.id}</td>
                  <td>{order.date}</td>
                  <td className="td-name">{order.distributorName}</td>
                  <td>
                    <div className="items-preview">
                      {order.items.slice(0, 2).map((item, i) => (
                        <span key={i} className="item-chip">{item.skuName} ×{item.quantity}</span>
                      ))}
                      {order.items.length > 2 && <span className="item-chip more">+{order.items.length - 2}</span>}
                    </div>
                  </td>
                  <td className="td-value">₹{order.total.toLocaleString()}</td>
                  <td>
                    <div className="smt-impact">
                      <div className="smt-bar-wrap">
                        <div className="smt-bar" style={{ width: `${smtRate}%` }}></div>
                      </div>
                      <span className="smt-rate">{order.smtRecsAccepted}/{order.smtRecsShown}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`order-status-badge ${sc.cls}`}>
                      {sc.icon} {sc.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
