import { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { Escalation } from '../data/mockData';
import { AlertTriangle, Clock, CheckCircle, MessageSquare, User, Calendar } from 'lucide-react';
import './Escalations.css';

export function Escalations() {
  const [escalations, setEscalations] = useState<Escalation[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    api.getEscalations().then(data => {
      setEscalations(data);
      setLoading(false);
    });
  }, []);

  const columns: { key: Escalation['status']; label: string; icon: React.ReactNode; color: string }[] = [
    { key: 'open', label: 'Open', icon: <AlertTriangle size={16} />, color: 'var(--color-danger)' },
    { key: 'in-progress', label: 'In Progress', icon: <Clock size={16} />, color: 'var(--color-warning-dark)' },
    { key: 'resolved', label: 'Resolved', icon: <CheckCircle size={16} />, color: 'var(--color-success)' },
  ];

  const getSeverityClass = (s: string) => `sev-${s}`;

  const getSlaStatus = (deadline: string) => {
    const now = new Date('2026-04-12');
    const sla = new Date(deadline);
    const diffDays = Math.ceil((sla.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return { label: `${Math.abs(diffDays)}d overdue`, cls: 'sla-breached' };
    if (diffDays <= 2) return { label: `${diffDays}d left`, cls: 'sla-warning' };
    return { label: `${diffDays}d left`, cls: 'sla-ok' };
  };

  const openCount = escalations.filter(e => e.status === 'open').length;
  const breachedCount = escalations.filter(e => {
    const sla = getSlaStatus(e.slaDeadline);
    return sla.cls === 'sla-breached' && e.status !== 'resolved';
  }).length;

  if (loading) return <div className="dashboard-loading"><div className="spinner"></div><p>Loading escalations...</p></div>;

  return (
    <div className="escalations-page animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Escalation Workflow</h1>
          <p className="page-subtitle">Track and resolve non-performance issues with SLA monitoring</p>
        </div>
      </div>

      {/* Summary */}
      <div className="esc-summary-bar">
        <div className="esc-sum-item">
          <AlertTriangle size={18} className="text-danger" />
          <div>
            <span className="esc-sum-val">{openCount}</span>
            <span className="esc-sum-label">Open</span>
          </div>
        </div>
        <div className="esc-sum-item">
          <Clock size={18} style={{ color: 'var(--color-warning-dark)' }} />
          <div>
            <span className="esc-sum-val">{breachedCount}</span>
            <span className="esc-sum-label">SLA Breached</span>
          </div>
        </div>
        <div className="esc-sum-item">
          <CheckCircle size={18} className="text-success" />
          <div>
            <span className="esc-sum-val">{escalations.filter(e => e.status === 'resolved').length}</span>
            <span className="esc-sum-label">Resolved</span>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="kanban-board">
        {columns.map(col => {
          const items = escalations.filter(e => e.status === col.key);
          return (
            <div key={col.key} className="kanban-column">
              <div className="kanban-header" style={{ borderTopColor: col.color }}>
                {col.icon}
                <span>{col.label}</span>
                <span className="kanban-count">{items.length}</span>
              </div>
              <div className="kanban-items">
                {items.map(esc => {
                  const sla = getSlaStatus(esc.slaDeadline);
                  const isExpanded = expandedId === esc.id;
                  return (
                    <div key={esc.id} className="kanban-card card" onClick={() => setExpandedId(isExpanded ? null : esc.id)}>
                      <div className="kc-top">
                        <span className={`severity-badge ${getSeverityClass(esc.severity)}`}>{esc.severity}</span>
                        <span className={`sla-badge ${sla.cls}`}>{sla.label}</span>
                      </div>
                      <h4 className="kc-dist">{esc.distributorName}</h4>
                      <p className="kc-reason">{esc.reason}</p>
                      <div className="kc-footer">
                        <span className="kc-assigned"><User size={12} /> {esc.assignedTo}</span>
                        <span className="kc-date"><Calendar size={12} /> {esc.createdAt}</span>
                      </div>

                      {isExpanded && (
                        <div className="kc-timeline animate-fade-in" onClick={e => e.stopPropagation()}>
                          <h5><MessageSquare size={14} /> Timeline</h5>
                          {esc.notes.map((note, i) => (
                            <div key={i} className="timeline-note">
                              <div className="tn-dot"></div>
                              <div className="tn-content">
                                <span className="tn-author">{note.author}</span>
                                <p>{note.text}</p>
                                <span className="tn-time">{new Date(note.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
                {items.length === 0 && (
                  <div className="kanban-empty">No escalations</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
