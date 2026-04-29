import { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { JBPPlan } from '../data/mockData';
import { Handshake, Target, ChevronDown, ChevronUp, MapPin, Calendar, Users, TrendingUp, Package, CreditCard, FileText, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import './JBP.css';

type TabType = 'active' | 'completed' | 'all';

export function JBP() {
  const [plans, setPlans] = useState<JBPPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('active');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const data = await api.getJBPPlans();
      setPlans(data);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = activeTab === 'all' ? plans
    : plans.filter(p => p.status === activeTab);

  const activePlans = plans.filter(p => p.status === 'active');
  const totalPipelineValue = activePlans.reduce((s, p) => s + p.quarterlyTarget, 0);
  const avgAchievement = activePlans.length > 0
    ? Math.round(activePlans.reduce((s, p) => s + (p.quarterlyAchieved / p.quarterlyTarget) * 100, 0) / activePlans.length)
    : 0;
  const atRiskInitiatives = activePlans.flatMap(p => p.initiatives).filter(i => i.status === 'at-risk' || i.status === 'behind').length;

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'volume': return <TrendingUp size={12} />;
      case 'range': return <Package size={12} />;
      case 'coverage': return <Users size={12} />;
      case 'payment': return <CreditCard size={12} />;
      default: return <Target size={12} />;
    }
  };

  if (loading) return (
    <div className="dashboard-loading"><div className="spinner"></div><p>Loading JBP workspace...</p></div>
  );

  return (
    <div className="jbp-page animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Joint Business Planning</h1>
          <p className="page-subtitle">Collaborative growth plans with top-performing distributors</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="jbp-summary-grid">
        <div className="jbp-summary-card">
          <Handshake size={22} className="text-primary" />
          <div>
            <span className="jbp-sum-val">{activePlans.length}</span>
            <span className="jbp-sum-label">Active Plans</span>
          </div>
        </div>
        <div className="jbp-summary-card">
          <Target size={22} className="text-success" />
          <div>
            <span className="jbp-sum-val">₹{(totalPipelineValue / 100000).toFixed(1)}L</span>
            <span className="jbp-sum-label">Pipeline Value</span>
          </div>
        </div>
        <div className="jbp-summary-card">
          <TrendingUp size={22} style={{ color: '#06b6d4' }} />
          <div>
            <span className="jbp-sum-val">{avgAchievement}%</span>
            <span className="jbp-sum-label">Avg. Achievement</span>
          </div>
        </div>
        <div className="jbp-summary-card">
          <AlertTriangle size={22} style={{ color: 'var(--color-warning-dark)' }} />
          <div>
            <span className="jbp-sum-val">{atRiskInitiatives}</span>
            <span className="jbp-sum-label">At-Risk Initiatives</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="ft-tabs" style={{ marginBottom: '1.5rem' }}>
        <button className={`ft-tab ${activeTab === 'active' ? 'active' : ''}`} onClick={() => setActiveTab('active')}>
          <CheckCircle2 size={16} /><span>Active Plans</span>
        </button>
        <button className={`ft-tab ${activeTab === 'completed' ? 'active' : ''}`} onClick={() => setActiveTab('completed')}>
          <FileText size={16} /><span>Completed</span>
        </button>
        <button className={`ft-tab ${activeTab === 'all' ? 'active' : ''}`} onClick={() => setActiveTab('all')}>
          <Handshake size={16} /><span>All Plans</span>
        </button>
      </div>

      {/* Plan Cards */}
      <div className="jbp-list">
        {filtered.map(plan => {
          const isExpanded = expandedId === plan.id;
          const achievementPct = Math.round((plan.quarterlyAchieved / plan.quarterlyTarget) * 100);

          return (
            <div key={plan.id} className="jbp-card card">
              <div className="jbp-card-header" onClick={() => setExpandedId(isExpanded ? null : plan.id)}>
                <div className="jbp-identity">
                  <div className="jbp-avatar">{plan.distributorName.charAt(0)}</div>
                  <div>
                    <div className="jbp-name">{plan.distributorName}</div>
                    <div className="jbp-meta">
                      <span><MapPin size={12} /> {plan.territory}, {plan.region}</span>
                      <span><Calendar size={12} /> {plan.startDate} → {plan.endDate}</span>
                    </div>
                  </div>
                </div>

                <div className="jbp-quick-stats">
                  <div className="jbp-quick-stat">
                    <span className="jbp-qs-label">Target</span>
                    <span className="jbp-qs-value">₹{(plan.quarterlyTarget / 100000).toFixed(1)}L</span>
                  </div>
                  <div className="jbp-quick-stat">
                    <span className="jbp-qs-label">Achieved</span>
                    <span className="jbp-qs-value" style={{ color: achievementPct >= 80 ? 'var(--color-success)' : 'var(--color-warning-dark)' }}>
                      {achievementPct}%
                    </span>
                  </div>
                  <div className="jbp-quick-stat">
                    <span className="jbp-qs-label">Initiatives</span>
                    <span className="jbp-qs-value">{plan.initiatives.length}</span>
                  </div>
                  <span className={`jbp-status-badge status-${plan.status}`}>{plan.status}</span>
                  {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </div>
              </div>

              {isExpanded && (
                <div className="jbp-expanded animate-slide-in">
                  {/* Achievement Bar */}
                  <div className="jbp-achievement-bar">
                    <div className="jbp-ach-track">
                      <div className="jbp-ach-fill" style={{ width: `${Math.min(100, achievementPct)}%` }}></div>
                    </div>
                    <div className="jbp-ach-labels">
                      <span>₹{(plan.quarterlyAchieved / 1000).toFixed(0)}K achieved</span>
                      <span>Target: ₹{(plan.quarterlyTarget / 1000).toFixed(0)}K</span>
                    </div>
                  </div>

                  {/* Initiatives */}
                  <div className="jbp-initiatives" style={{ marginTop: '1.25rem' }}>
                    <h4><Target size={16} className="text-primary" /> Growth Initiatives</h4>
                    <div className="initiative-list">
                      {plan.initiatives.map(ini => {
                        const pct = Math.min(100, Math.round((ini.current / ini.target) * 100));
                        return (
                          <div key={ini.id} className="initiative-card">
                            <div className="initiative-top">
                              <span className="initiative-title">{ini.title}</span>
                              <span className={`ini-status ${ini.status}`}>{ini.status.replace('-', ' ')}</span>
                            </div>
                            <div className="initiative-progress">
                              <div className="ini-bar-track">
                                <div className={`ini-bar-fill ${ini.status}`} style={{ width: `${pct}%` }}></div>
                              </div>
                              <span className="ini-progress-label">{ini.current} / {ini.target} {ini.unit}</span>
                            </div>
                            <div className="initiative-meta">
                              <span className="ini-cat-badge">{getCategoryIcon(ini.category)} {ini.category}</span>
                              <span><Clock size={11} /> Due: {ini.dueDate}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Detail Grid */}
                  <div className="jbp-expanded-grid" style={{ marginTop: '1.25rem' }}>
                    <div className="jbp-detail-section">
                      <h4><Calendar size={16} className="text-primary" /> Review Schedule</h4>
                      <div className="jbp-detail-row"><span>Last Review</span><strong>{plan.lastReviewDate}</strong></div>
                      <div className="jbp-detail-row"><span>Next Review</span><strong>{plan.nextReviewDate}</strong></div>
                      <div className="jbp-detail-row"><span>Plan Owner</span><strong>{plan.ownerName}</strong></div>
                    </div>
                    <div className="jbp-detail-section">
                      <h4><TrendingUp size={16} className="text-success" /> Performance</h4>
                      <div className="jbp-detail-row">
                        <span>On-Track Initiatives</span>
                        <strong className="text-success">{plan.initiatives.filter(i => i.status === 'on-track').length}</strong>
                      </div>
                      <div className="jbp-detail-row">
                        <span>At-Risk Initiatives</span>
                        <strong style={{ color: 'var(--color-warning-dark)' }}>{plan.initiatives.filter(i => i.status === 'at-risk').length}</strong>
                      </div>
                      <div className="jbp-detail-row">
                        <span>Behind Initiatives</span>
                        <strong className="text-danger">{plan.initiatives.filter(i => i.status === 'behind').length}</strong>
                      </div>
                    </div>
                    <div className="jbp-notes">
                      <strong>Notes: </strong>{plan.notes}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="dashboard-loading" style={{ height: '20vh' }}>
            <p>No plans found for this filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}
