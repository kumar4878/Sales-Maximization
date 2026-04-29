import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { BeatPlan, Retailer, ActionPlan, RetailerLoyalty } from '../data/mockData';
import { mockDistributors } from '../data/mockData';
import { MapPin, Users, Calendar, Target, CheckCircle, Circle, ClipboardList, Star, TrendingUp, Activity, Upload, Award } from 'lucide-react';
import './FieldTeam.css';

type TabType = 'beats' | 'retailers' | 'engagement' | 'actions';

export function FieldTeam() {
  const [activeTab, setActiveTab] = useState<TabType>('beats');
  const [beatPlans, setBeatPlans] = useState<BeatPlan[]>([]);
  const [retailers, setRetailers] = useState<Retailer[]>([]);
  const [actionPlans, setActionPlans] = useState<ActionPlan[]>([]);
  const [retailerLoyalty, setRetailerLoyalty] = useState<RetailerLoyalty[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedBeat, setExpandedBeat] = useState<string | null>(null);
  const [expandedRetailer, setExpandedRetailer] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const [bp, ret, ap, , rl] = await Promise.all([
        api.getBeatPlans(),
        api.getRetailers(),
        api.getActionPlans(),
        api.getVisitDispositions(),
        api.getRetailerLoyalty(),
      ]);
      setBeatPlans(bp);
      setRetailers(ret);
      setActionPlans(ap);
      setRetailerLoyalty(rl);
      setLoading(false);
    }
    load();
  }, []);

  const tabs: { key: TabType; label: string; icon: React.ReactNode }[] = [
    { key: 'beats', label: 'Beat Plans', icon: <MapPin size={16} /> },
    { key: 'retailers', label: 'Retailer Map', icon: <Users size={16} /> },
    { key: 'engagement', label: 'Engagement Scores', icon: <Activity size={16} /> },
    { key: 'actions', label: 'Action Plans', icon: <ClipboardList size={16} /> },
  ];

  const getPriorityClass = (p: string) => `priority-${p}`;
  const getStatusClass = (s: string) => `beat-status-${s}`;

  const getEngagementColor = (score: number) => {
    if (score >= 80) return 'var(--color-success)';
    if (score >= 50) return 'var(--color-warning-dark)';
    return 'var(--color-danger)';
  };

  const getEngagementLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Average';
    return 'Poor';
  };

  const getActionTypeIcon = (type: string) => {
    if (type === 'underperformance') return <TrendingUp size={16} />;
    if (type === 'credit-risk') return <Target size={16} />;
    return <ClipboardList size={16} />;
  };

  const getActionTypeLabel = (type: string) => {
    if (type === 'underperformance') return 'Underperformance';
    if (type === 'credit-risk') return 'Credit Risk';
    return 'Range Gap';
  };

  if (loading) return <div className="dashboard-loading"><div className="spinner"></div><p>Loading field operations...</p></div>;

  return (
    <div className="field-team-page animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Field Operations</h1>
          <p className="page-subtitle">Beat plans, retailer mapping, engagement & action tracking</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="ft-tabs">
        {tabs.map(tab => (
          <button
            key={tab.key}
            className={`ft-tab ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Beat Plans Tab */}
      {activeTab === 'beats' && (
        <div className="ft-content animate-fade-in">
          <div className="ft-summary-row">
            <div className="ft-summary-card">
              <span className="ft-sum-val">{beatPlans.length}</span>
              <span className="ft-sum-label">Total Beats</span>
            </div>
            <div className="ft-summary-card">
              <span className="ft-sum-val">{beatPlans.filter(b => b.status === 'active').length}</span>
              <span className="ft-sum-label">Active</span>
            </div>
            <div className="ft-summary-card">
              <span className="ft-sum-val">{Math.round(beatPlans.reduce((s, b) => s + b.completionRate, 0) / beatPlans.length)}%</span>
              <span className="ft-sum-label">Avg Completion</span>
            </div>
          </div>

          {/* AI-Prioritized Morning Brief */}
          <div className="morning-brief-panel card">
            <div className="brief-header">
              <div className="brief-title">
                <Target size={18} className="text-primary" />
                <h3>Morning Brief: Today's Priorities</h3>
              </div>
              <span className="badge-subtitle">AI-Scored Opportunities</span>
            </div>
            <div className="brief-content">
              {beatPlans.filter(b => b.status === 'active').slice(0, 2).map((beat, idx) => (
                <div key={`brief-${beat.id}`} className="brief-item">
                  <div className="brief-item-meta">
                    <span className={`priority-rank rank-${idx + 1}`}>#{idx + 1}</span>
                    <div>
                      <strong>{beat.name}</strong>
                      <p>{beat.territory} • {beat.tmName}</p>
                    </div>
                  </div>
                  <div className="brief-item-reasons">
                    <span className="reason-tag">High Scheme Gap</span>
                    <span className="reason-tag">Credit Risk Overdue</span>
                  </div>
                  <button className="btn-secondary btn-small" onClick={() => setExpandedBeat(expandedBeat === beat.id ? null : beat.id)}>
                    {expandedBeat === beat.id ? 'Close Kit' : 'Open Kit'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="beat-grid">
            {beatPlans.map(beat => {
              const isExpanded = expandedBeat === beat.id;
              return (
              <div key={beat.id} className={`beat-card card ${isExpanded ? 'expanded' : ''}`} onClick={() => setExpandedBeat(isExpanded ? null : beat.id)}>
                <div className="beat-card-top">
                  <div>
                    <h3>{beat.name}</h3>
                    <p className="beat-meta"><MapPin size={13} /> {beat.territory} • <Users size={13} /> {beat.tmName}</p>
                  </div>
                  <div className="beat-badges">
                    <span className={`priority-badge ${getPriorityClass(beat.priority)}`}>{beat.priority}</span>
                    <span className={`beat-status ${getStatusClass(beat.status)}`}>{beat.status}</span>
                  </div>
                </div>
                <div className="beat-details">
                  <div className="beat-detail-row">
                    <span><Calendar size={13} /> Schedule</span>
                    <strong>{beat.visitSchedule}</strong>
                  </div>
                  <div className="beat-detail-row">
                    <span><Star size={13} /> Recommended</span>
                    <strong>{beat.recommendedFrequency}</strong>
                  </div>
                  <div className="beat-detail-row">
                    <span><Users size={13} /> Retailers</span>
                    <strong>{beat.retailerIds.length}</strong>
                  </div>
                </div>
                <div className="beat-progress">
                  <div className="beat-progress-header">
                    <span>Completion</span>
                    <span className="beat-completion-val">{beat.completionRate}%</span>
                  </div>
                  <div className="beat-progress-bar">
                    <div className="beat-progress-fill" style={{ width: `${beat.completionRate}%`, background: beat.completionRate >= 80 ? 'var(--color-success)' : beat.completionRate >= 50 ? 'var(--color-warning-dark)' : 'var(--color-danger)' }}></div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="pre-visit-kit animate-fade-in" onClick={e => e.stopPropagation()}>
                    <h4>Pre-Visit Kit</h4>
                    <div className="pvk-grid">
                      <div className="pvk-section">
                        <h5>Last 3 Orders</h5>
                        <ul>
                          <li>₹48,600 • 2026-04-11</li>
                          <li>₹32,400 • 2026-04-05</li>
                          <li>₹55,800 • 2026-03-20</li>
                        </ul>
                      </div>
                      <div className="pvk-section">
                        <h5>Scheme Gap</h5>
                        <p className="text-warning">₹12,000 to reach Silver Coin</p>
                      </div>
                      <div className="pvk-section">
                        <h5>Missing Range</h5>
                        <div className="tags">
                          <span className="missing-tag">Product S</span>
                          <span className="missing-tag">Product D</span>
                        </div>
                      </div>
                      <div className="pvk-section">
                        <h5>Outstanding</h5>
                        <p className="text-danger">₹38,000 (30d bucket)</p>
                      </div>
                    </div>
                    
                    <div className="visit-disposition">
                      <h5>Post-Visit Disposition</h5>
                      <div className="disposition-actions">
                        <button className="btn-secondary btn-small success"><CheckCircle size={14} /> Order Placed</button>
                        <button className="btn-secondary btn-small warning"><Calendar size={14} /> Follow-up</button>
                        <button className="btn-secondary btn-small danger"><Circle size={14} /> Not Interested</button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )})}
          </div>
        </div>
      )}

      {/* Retailers Tab */}
      {activeTab === 'retailers' && (
        <div className="ft-content animate-fade-in">
          <div className="retailer-header-row">
            <div className="ft-summary-row" style={{ flex: 1 }}>
              <div className="ft-summary-card">
                <span className="ft-sum-val">{retailers.length}</span>
                <span className="ft-sum-label">Total Retailers</span>
              </div>
              <div className="ft-summary-card">
                <span className="ft-sum-val">{retailers.filter(r => r.status === 'active').length}</span>
                <span className="ft-sum-label">Active</span>
              </div>
              <div className="ft-summary-card">
                <span className="ft-sum-val">{retailers.filter(r => r.status === 'churned').length}</span>
                <span className="ft-sum-label">Churned</span>
              </div>
            </div>
            <button className="btn-primary upload-btn">
              <Upload size={16} /> Bulk Upload
            </button>
          </div>
          <div className="retailers-table-card card">
            <table className="retailers-table">
              <thead>
                <tr>
                  <th>Retailer</th>
                  <th>Distributor</th>
                  <th>Beat</th>
                  <th>Territory</th>
                  <th>Loyalty Tier</th>
                  <th>Last Visit</th>
                  <th>Last Order</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {retailers.map(ret => {
                  const dist = mockDistributors.find(d => d.id === ret.distributorId);
                  const beat = beatPlans.find(b => b.id === ret.beatId);
                  const loyalty = retailerLoyalty.find(l => l.retailerId === ret.id);
                  const isExpanded = expandedRetailer === ret.id;
                  
                  return (
                    <React.Fragment key={ret.id}>
                      <tr className={`retailer-row ${isExpanded ? 'expanded' : ''}`} onClick={() => setExpandedRetailer(isExpanded ? null : ret.id)}>
                        <td className="td-name">{ret.name}</td>
                        <td>{dist?.name || '—'}</td>
                        <td><span className="region-badge">{beat?.name || ret.beatId}</span></td>
                        <td>{ret.territory}</td>
                        <td>
                          {loyalty ? (
                            <span className={`loyalty-badge tier-${loyalty.tier.toLowerCase()}`}>
                              <Award size={12} /> {loyalty.tier}
                            </span>
                          ) : <span className="text-muted">—</span>}
                        </td>
                        <td>{ret.lastVisit}</td>
                        <td>{ret.lastOrder}</td>
                        <td><span className={`ret-status ret-${ret.status}`}>{ret.status}</span></td>
                      </tr>
                      {isExpanded && loyalty && (
                        <tr className="retailer-expanded-row">
                          <td colSpan={8}>
                            <div className="retailer-loyalty-panel animate-fade-in">
                              <div className="loyalty-header">
                                <div>
                                  <h4>Loyalty Program Status</h4>
                                  <p>{loyalty.points} pts • {loyalty.nextTierPoints - loyalty.points} to {loyalty.nextTier}</p>
                                </div>
                                <div className="loyalty-value">
                                  <span>Redeemable Value</span>
                                  <strong>₹{loyalty.redeemableValue}</strong>
                                </div>
                              </div>
                              <div className="loyalty-progress-bar">
                                <div className="loyalty-fill" style={{ width: `${(loyalty.points / loyalty.nextTierPoints) * 100}%` }}></div>
                              </div>
                              <div className="loyalty-benefits">
                                <h5>Current Benefits</h5>
                                <ul>
                                  {loyalty.benefits.map((b, i) => (
                                    <li key={i}><CheckCircle size={12} className="text-success" /> {b}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Engagement Scores Tab */}
      {activeTab === 'engagement' && (
        <div className="ft-content animate-fade-in">
          <div className="engagement-grid">
            {retailers.map(ret => (
              <div key={ret.id} className="engagement-card card">
                <div className="eng-header">
                  <div className="eng-avatar">{ret.name.charAt(0)}</div>
                  <div>
                    <h4>{ret.name}</h4>
                    <p className="eng-territory"><MapPin size={12} /> {ret.territory}</p>
                  </div>
                  <span className={`ret-status ret-${ret.status}`}>{ret.status}</span>
                </div>
                <div className="eng-score-ring">
                  <svg viewBox="0 0 100 100" className="eng-svg">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="var(--color-border)" strokeWidth="6" />
                    <circle
                      cx="50" cy="50" r="42" fill="none"
                      stroke={getEngagementColor(ret.engagementScore)}
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={`${ret.engagementScore * 2.64} 264`}
                      transform="rotate(-90 50 50)"
                    />
                  </svg>
                  <div className="eng-score-text">
                    <span className="eng-score-val">{ret.engagementScore}</span>
                    <span className="eng-score-label">{getEngagementLabel(ret.engagementScore)}</span>
                  </div>
                </div>
                <div className="eng-metrics">
                  <div className="eng-metric">
                    <span className="eng-m-label">Visits/Mo</span>
                    <span className="eng-m-val">{ret.visitFrequency}</span>
                  </div>
                  <div className="eng-metric">
                    <span className="eng-m-label">Conversion</span>
                    <span className="eng-m-val">{ret.conversionRate}%</span>
                  </div>
                  <div className="eng-metric">
                    <span className="eng-m-label">Last Visit</span>
                    <span className="eng-m-val">{ret.lastVisit.slice(5)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Plans Tab */}
      {activeTab === 'actions' && (
        <div className="ft-content animate-fade-in">
          <div className="ft-summary-row">
            <div className="ft-summary-card">
              <span className="ft-sum-val">{actionPlans.filter(a => a.status === 'active').length}</span>
              <span className="ft-sum-label">Active Plans</span>
            </div>
            <div className="ft-summary-card">
              <span className="ft-sum-val">{actionPlans.filter(a => a.status === 'completed').length}</span>
              <span className="ft-sum-label">Completed</span>
            </div>
            <div className="ft-summary-card">
              <span className="ft-sum-val">
                {actionPlans.reduce((s, a) => s + a.tasks.filter(t => t.completed).length, 0)}/{actionPlans.reduce((s, a) => s + a.tasks.length, 0)}
              </span>
              <span className="ft-sum-label">Tasks Done</span>
            </div>
          </div>
          <div className="action-plans-list">
            {actionPlans.map(plan => {
              const completedTasks = plan.tasks.filter(t => t.completed).length;
              const progress = Math.round((completedTasks / plan.tasks.length) * 100);
              return (
                <div key={plan.id} className={`action-plan-card card ${plan.status === 'completed' ? 'completed' : ''}`}>
                  <div className="ap-header">
                    <div className="ap-type-badge">
                      {getActionTypeIcon(plan.type)}
                      <span>{getActionTypeLabel(plan.type)}</span>
                    </div>
                    <span className={`ap-status ap-${plan.status}`}>{plan.status}</span>
                  </div>
                  <h3 className="ap-dist-name">{plan.distributorName}</h3>
                  <p className="ap-meta">By {plan.createdBy} • Target: {plan.targetDate}</p>
                  <div className="ap-progress">
                    <div className="ap-progress-bar">
                      <div className="ap-progress-fill" style={{ width: `${progress}%` }}></div>
                    </div>
                    <span className="ap-progress-text">{completedTasks}/{plan.tasks.length} tasks</span>
                  </div>
                  <div className="ap-tasks">
                    {plan.tasks.map(task => (
                      <div key={task.id} className={`ap-task ${task.completed ? 'done' : ''}`}>
                        {task.completed ? <CheckCircle size={15} className="text-success" /> : <Circle size={15} />}
                        <span>{task.description}</span>
                        <span className="ap-task-date">{task.dueDate}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
