import { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { Distributor, CompetitionSignal, ChurnSignal, HealthScoreCard, ProspectDistributor, EarlyPaymentOffer, CreditRuleResult } from '../data/mockData';
import { mockSKUs } from '../data/mockData';
import { Users, AlertTriangle, TrendingUp, TrendingDown, ChevronDown, ChevronUp, MapPin, Phone, CreditCard, Package, Target, BarChart3, Shield, Swords, Heart, AlertOctagon, Lightbulb, UserPlus, Gift, Zap, Clock, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import './Distributors.css';

type TabType = 'active' | 'prospects';

export function Distributors() {
  const [activeTab, setActiveTab] = useState<TabType>('active');
  const [distributors, setDistributors] = useState<Distributor[]>([]);
  const [prospects, setProspects] = useState<ProspectDistributor[]>([]);
  const [earlyPaymentOffers, setEarlyPaymentOffers] = useState<EarlyPaymentOffer[]>([]);
  const [regionFilter, setRegionFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [competitionSignals, setCompetitionSignals] = useState<CompetitionSignal[]>([]);
  const [churnSignals, setChurnSignals] = useState<ChurnSignal[]>([]);
  const [healthScores, setHealthScores] = useState<HealthScoreCard[]>([]);
  const [creditRules, setCreditRules] = useState<CreditRuleResult[]>([]);

  useEffect(() => {
    async function load() {
      const [data, cs, churn, health, pros, offers, crRules] = await Promise.all([
        api.getDistributors(regionFilter),
        api.getCompetitionSignals(),
        api.getChurnSignals(),
        api.getHealthScoreCard(),
        api.getProspects(),
        api.getEarlyPaymentOffers(),
        api.getCreditRuleEngine(),
      ]);
      setDistributors(data);
      setCompetitionSignals(cs);
      setChurnSignals(churn);
      setHealthScores(health);
      setProspects(pros);
      setEarlyPaymentOffers(offers);
      setCreditRules(crRules);
      setLoading(false);
    }
    load();
  }, [regionFilter]);

  const regions = ['All', 'North-West', 'Central', 'South', 'East'];

  const filtered = distributors.filter(d => {
    if (statusFilter === 'at-risk' && d.status !== 'at-risk') return false;
    if (statusFilter === 'active' && d.status !== 'active') return false;
    if (statusFilter === 'churn-risk' && d.churnRiskScore < 60) return false;
    if (statusFilter === 'inactive' && d.status !== 'inactive') return false;
    return true;
  });

  const getCreditPercent = (d: Distributor) => Math.round((d.creditUtilized / d.creditLimit) * 100);
  const getCreditColor = (pct: number) => {
    if (pct >= 90) return 'var(--color-danger)';
    if (pct >= 70) return 'var(--color-warning)';
    return 'var(--color-success)';
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      'active': { label: 'Active', className: 'status-active' },
      'at-risk': { label: 'At Risk', className: 'status-risk' },
      'inactive': { label: 'Inactive', className: 'status-inactive' },
    };
    return map[status] || map['active'];
  };

  if (loading) return (
    <div className="dashboard-loading"><div className="spinner"></div><p>Loading distributors...</p></div>
  );

  return (
    <div className="distributors-page animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Distributor Management</h1>
          <p className="page-subtitle">Performance, credit, and scheme tracking across {filtered.length} distributors</p>
        </div>
        <div className="header-filters">
          <select value={regionFilter} onChange={e => setRegionFilter(e.target.value)} className="filter-select">
            {regions.map(r => <option key={r} value={r}>{r === 'All' ? 'All Regions' : r}</option>)}
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="filter-select">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="at-risk">At Risk</option>
            <option value="churn-risk">High Churn Risk</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      <div className="ft-tabs" style={{ marginBottom: '1.5rem' }}>
        <button className={`ft-tab ${activeTab === 'active' ? 'active' : ''}`} onClick={() => setActiveTab('active')}>
          <Users size={16} />
          <span>Active Distributors</span>
        </button>
        <button className={`ft-tab ${activeTab === 'prospects' ? 'active' : ''}`} onClick={() => setActiveTab('prospects')}>
          <UserPlus size={16} />
          <span>Prospect Pipeline</span>
        </button>
      </div>

      {activeTab === 'active' && (
        <div className="active-distributors-content animate-fade-in">
          {/* Summary Cards */}
      <div className="dist-summary-grid">
        <div className="dist-summary-card">
          <Users size={20} className="text-primary" />
          <div>
            <span className="summary-val">{filtered.length}</span>
            <span className="summary-label">Total</span>
          </div>
        </div>
        <div className="dist-summary-card">
          <TrendingUp size={20} className="text-success" />
          <div>
            <span className="summary-val">{filtered.filter(d => d.status === 'active').length}</span>
            <span className="summary-label">Active</span>
          </div>
        </div>
        <div className="dist-summary-card">
          <AlertTriangle size={20} className="text-danger" />
          <div>
            <span className="summary-val">{filtered.filter(d => d.status === 'at-risk').length}</span>
            <span className="summary-label">At Risk</span>
          </div>
        </div>
        <div className="dist-summary-card">
          <CreditCard size={20} style={{ color: 'var(--color-warning-dark)' }} />
          <div>
            <span className="summary-val">{filtered.filter(d => getCreditPercent(d) >= 80).length}</span>
            <span className="summary-label">High Credit</span>
          </div>
        </div>
      </div>

      {/* Distributor List */}
      <div className="dist-list">
        {filtered.map(dist => {
          const creditPct = getCreditPercent(dist);
          const creditColor = getCreditColor(creditPct);
          const badge = getStatusBadge(dist.status);
          const isExpanded = expandedId === dist.id;
          const sales = dist.monthlySales;
          const lastMonth = sales[sales.length - 1]?.value || 0;
          const prevMonth = sales[sales.length - 2]?.value || 0;
          const growth = prevMonth > 0 ? Math.round(((lastMonth - prevMonth) / prevMonth) * 100) : 0;
          const churn = churnSignals.find(c => c.distributorId === dist.id);
          const health = healthScores.find(h => h.distributorId === dist.id);
          const creditRule = creditRules.find(cr => cr.distributorId === dist.id);

          return (
            <div key={dist.id} className={`dist-card card ${isExpanded ? 'expanded' : ''}`}>
              <div className="dist-card-header" onClick={() => setExpandedId(isExpanded ? null : dist.id)}>
                <div className="dist-identity">
                  <div className="dist-avatar">{dist.name.charAt(0)}</div>
                  <div>
                    <h3 className="dist-name">{dist.name}</h3>
                    <div className="dist-meta">
                      <span><MapPin size={13} /> {dist.territory}, {dist.region}</span>
                      <span><Phone size={13} /> {dist.contactPerson}</span>
                    </div>
                  </div>
                </div>

                <div className="dist-quick-stats">
                  <div className="quick-stat">
                    <span className="qs-label">Credit</span>
                    <div className="mini-bar-container">
                      <div className="mini-bar" style={{ width: `${Math.min(100, creditPct)}%`, background: creditColor }}></div>
                    </div>
                    <span className="qs-value" style={{ color: creditColor }}>{creditPct}%</span>
                  </div>
                  <div className="quick-stat">
                    <span className="qs-label">Range</span>
                    <span className="qs-value">{dist.rangeCompliance}%</span>
                  </div>
                  <div className="quick-stat">
                    <span className="qs-label">MoM</span>
                    <span className={`qs-value ${growth >= 0 ? 'text-success' : 'text-danger'}`}>
                      {growth >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />} {growth > 0 && '+'}{growth}%
                    </span>
                  </div>
                  <span className={`status-badge ${badge.className}`}>{badge.label}</span>
                  {/* Health Score Badge */}
                  {health && (
                    <span className={`health-score-badge hs-${health.overallScore >= 70 ? 'good' : health.overallScore >= 40 ? 'mid' : 'low'}`}
                      title={`Health Score: ${health.overallScore} | Peer: Top ${100 - health.peerPercentile}%`}>
                      <Heart size={11} /> {health.overallScore}
                    </span>
                  )}
                  {/* Churn Risk Badge */}
                  {churn && churn.riskScore >= 60 && (
                    <span className="churn-badge" title={churn.signals.join(', ')}>
                      <AlertOctagon size={11} /> Churn {churn.riskScore}%
                    </span>
                  )}
                  {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </div>
              </div>

              {isExpanded && (
                <div className="dist-expanded animate-slide-in">
                  <div className="expanded-grid">
                    {/* Credit Details */}
                    <div className="detail-section">
                      <h4><CreditCard size={16} /> Credit & Collections</h4>
                      <div className="detail-row">
                        <span>Credit Limit</span><strong>₹{dist.creditLimit.toLocaleString()}</strong>
                      </div>
                      <div className="detail-row">
                        <span>Utilized</span><strong style={{ color: creditColor }}>₹{dist.creditUtilized.toLocaleString()}</strong>
                      </div>
                      <div className="detail-row">
                        <span>Available</span><strong className="text-success">₹{(dist.creditLimit - dist.creditUtilized).toLocaleString()}</strong>
                      </div>
                      <div className="detail-row">
                        <span>Outstanding</span><strong>₹{dist.outstandingAmount.toLocaleString()}</strong>
                      </div>
                      <div className="aging-grid">
                        <div className="aging-bucket"><span className="aging-label">Current</span><span className="aging-val">₹{dist.agingBuckets.current.toLocaleString()}</span></div>
                        <div className="aging-bucket"><span className="aging-label">30 Days</span><span className="aging-val">{dist.agingBuckets['30d'] > 0 ? `₹${dist.agingBuckets['30d'].toLocaleString()}` : '—'}</span></div>
                        <div className="aging-bucket warning"><span className="aging-label">60 Days</span><span className="aging-val">{dist.agingBuckets['60d'] > 0 ? `₹${dist.agingBuckets['60d'].toLocaleString()}` : '—'}</span></div>
                        <div className="aging-bucket danger"><span className="aging-label">90+ Days</span><span className="aging-val">{dist.agingBuckets['90d'] > 0 ? `₹${dist.agingBuckets['90d'].toLocaleString()}` : '—'}</span></div>
                      </div>
                      
                      {earlyPaymentOffers.filter(o => o.distributorId === dist.id).map(offer => (
                        <div key={offer.bucket} className="early-payment-panel">
                          <h5><Gift size={14} className="text-primary" /> Early Payment Offer</h5>
                          <p>Clear <strong>₹{offer.outstanding.toLocaleString()}</strong> ({offer.bucket}) by <strong>{offer.offerExpiry}</strong></p>
                          <div className="epo-benefits">
                            <span className="epo-tag success">Save ₹{offer.savingsAmount.toLocaleString()} ({(offer.discountPct * 100).toFixed(1)}%)</span>
                            {offer.additionalCredit > 0 && <span className="epo-tag primary">+₹{offer.additionalCredit.toLocaleString()} Credit</span>}
                          </div>
                          <button className="btn-secondary btn-small epo-btn">Send Reminder</button>
                        </div>
                      ))}

                      {/* Dynamic Credit Engine */}
                      {creditRule && (
                        <div className="credit-engine-panel">
                          <h5><Zap size={14} className="text-primary" /> AI Credit Engine</h5>
                          <div className="ce-risk-row">
                            <span className="ce-label">Risk Grade</span>
                            <span className={`ce-grade grade-${creditRule.riskGrade}`}>{creditRule.riskGrade}</span>
                          </div>
                          <div className="ce-limits-row">
                            <div className="ce-limit">
                              <span className="ce-limit-label">Current Limit</span>
                              <span className="ce-limit-val">₹{creditRule.currentLimit.toLocaleString()}</span>
                            </div>
                            <ArrowRight size={16} className="text-muted" />
                            <div className="ce-limit">
                              <span className="ce-limit-label">Recommended</span>
                              <span className={`ce-limit-val ${creditRule.recommendedLimit > creditRule.currentLimit ? 'text-success' : 'text-danger'}`}>
                                ₹{creditRule.recommendedLimit.toLocaleString()}
                              </span>
                            </div>
                          </div>
                          <div className="ce-scores">
                            <div className="ce-score-item">
                              <span className="ce-score-label">Payment Velocity</span>
                              <div className="ce-score-bar"><div className="ce-score-fill" style={{ width: `${creditRule.paymentVelocityScore}%`, background: creditRule.paymentVelocityScore >= 70 ? 'var(--color-success)' : creditRule.paymentVelocityScore >= 40 ? 'var(--color-warning)' : 'var(--color-danger)' }}></div></div>
                              <span className="ce-score-val">{creditRule.paymentVelocityScore}/100</span>
                            </div>
                            <div className="ce-score-item">
                              <span className="ce-score-label">DSO vs Benchmark</span>
                              <div className="ce-dso-compare">
                                <span className={creditRule.avgDSO <= creditRule.industryBenchmarkDSO ? 'text-success' : 'text-danger'}>{creditRule.avgDSO}d</span>
                                <span className="text-muted">/ {creditRule.industryBenchmarkDSO}d avg</span>
                              </div>
                            </div>
                            <div className="ce-score-item">
                              <span className="ce-score-label">On-Time Payment</span>
                              <span className={`ce-score-val ${creditRule.onTimePaymentPct >= 80 ? 'text-success' : 'text-danger'}`}>{creditRule.onTimePaymentPct}%</span>
                            </div>
                          </div>
                          {creditRule.adjustmentHistory.length > 0 && (
                            <div className="ce-history">
                              <span className="ce-history-title"><Clock size={12} /> Adjustment History</span>
                              {creditRule.adjustmentHistory.map((adj, i) => (
                                <div key={i} className="ce-history-item">
                                  <span className="ce-hist-date">{adj.date}</span>
                                  <span className="ce-hist-change">₹{(adj.oldLimit/1000).toFixed(0)}K → ₹{(adj.newLimit/1000).toFixed(0)}K</span>
                                  <span className={`ce-hist-type type-${adj.type}`}>{adj.type}</span>
                                  <span className="ce-hist-reason">{adj.reason}</span>
                                </div>
                              ))}
                            </div>
                          )}
                          {creditRule.recommendedLimit !== creditRule.currentLimit && (
                            <button className="btn-primary btn-small" style={{ marginTop: '0.5rem', width: '100%' }}>Apply Recommendation</button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Sales Chart */}
                    <div className="detail-section">
                      <h4><BarChart3 size={16} /> Monthly Sales Trend</h4>
                      <ResponsiveContainer width="100%" height={180}>
                        <BarChart data={dist.monthlySales}>
                          <XAxis dataKey="month" axisLine={false} tickLine={false} fontSize={12} />
                          <YAxis axisLine={false} tickLine={false} fontSize={12} />
                          <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '0.8rem' }} />
                          <Bar dataKey="value" fill="var(--color-primary)" radius={[4, 4, 0, 0]} name="Sales (₹)" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Performance */}
                    <div className="detail-section">
                      <h4><Target size={16} /> Performance</h4>
                      <div className="detail-row">
                        <span>Scheme Achievement</span>
                        <div className="inline-bar-wrap">
                          <div className="inline-bar"><div className="inline-bar-fill" style={{ width: `${dist.schemeAchievement}%` }}></div></div>
                          <strong>{dist.schemeAchievement}%</strong>
                        </div>
                      </div>
                      <div className="detail-row">
                        <span>Range Compliance</span>
                        <div className="inline-bar-wrap">
                          <div className="inline-bar"><div className="inline-bar-fill bg-success" style={{ width: `${dist.rangeCompliance}%` }}></div></div>
                          <strong>{dist.rangeCompliance}%</strong>
                        </div>
                      </div>
                      <div className="detail-row">
                        <span>Last Order</span><strong>{dist.lastOrderDate}</strong>
                      </div>
                      <h5 style={{ marginTop: '0.75rem', marginBottom: '0.5rem' }}>
                        <Package size={14} /> Top Products
                      </h5>
                      <div className="top-products-list">
                        {dist.topProducts.map(skuId => {
                          const sku = mockSKUs.find(s => s.id === skuId);
                          return sku ? (
                            <span key={skuId} className="product-chip">{sku.name}</span>
                          ) : null;
                        })}
                      </div>
                    </div>

                    {/* Health Score + Churn Panel */}
                    {(health || churn) && (
                      <div className="detail-section health-churn-section">
                        {health && (
                          <>
                            <h4><Heart size={16} /> Health Score Card</h4>
                            <div className="health-gauge-row">
                              <div className={`health-gauge hs-${health.overallScore >= 70 ? 'good' : health.overallScore >= 40 ? 'mid' : 'low'}`}>
                                <span className="gauge-value">{health.overallScore}</span>
                                <span className="gauge-label">/ 100</span>
                              </div>
                              <span className="peer-label">Top {100 - health.peerPercentile}% in territory</span>
                            </div>
                            <div className="health-dims">
                              {Object.entries(health.dimensions).map(([key, val]) => (
                                <div key={key} className="dim-row">
                                  <span className="dim-label">{key.charAt(0).toUpperCase() + key.slice(1)}</span>
                                  <div className="dim-bar"><div className="dim-fill" style={{ width: `${val}%`, background: val >= 70 ? '#10b981' : val >= 40 ? '#f59e0b' : '#ef4444' }}></div></div>
                                  <span className="dim-val">{val}</span>
                                </div>
                              ))}
                            </div>
                          </>
                        )}
                        {churn && churn.riskScore >= 30 && (
                          <div className="churn-panel">
                            <h5><AlertOctagon size={14} /> Churn Risk: <span className={`churn-score cs-${churn.riskScore >= 70 ? 'high' : churn.riskScore >= 40 ? 'med' : 'low'}`}>{churn.riskScore}%</span></h5>
                            <div className="churn-signals">
                              {churn.signals.map((s, i) => <span key={i} className="churn-signal-tag">⚠ {s}</span>)}
                            </div>
                            <div className="churn-actions">
                              <span className="churn-actions-title"><Lightbulb size={12} /> Suggested Actions</span>
                              {churn.suggestedActions.map((a, i) => <span key={i} className="churn-action-tag">→ {a}</span>)}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Competition Intel Section (FR-016) */}
      <div className="section-divider">
        <h2 className="comp-section-title"><Swords size={20} /> Competition Intelligence</h2>
        <p className="comp-section-subtitle">Competitor product signals and churn-risk indicators</p>
      </div>

      <div className="competition-grid">
        {competitionSignals.map(signal => (
          <div key={signal.id} className="comp-card card">
            <div className="comp-card-top">
              <div className="comp-brand">
                <Shield size={16} />
                <span>{signal.competitorBrand}</span>
              </div>
              <span className={`comp-impact impact-${signal.impactLevel}`}>{signal.impactLevel}</span>
            </div>
            <h4 className="comp-product">{signal.competitorProduct}</h4>
            <p className="comp-category">{signal.category}</p>
            <p className="comp-notes">{signal.notes}</p>
            <div className="comp-footer">
              <span className="comp-dist">{signal.distributorName}</span>
              <span className="comp-date">{signal.date}</span>
            </div>
            <div className="comp-reporter">Reported by {signal.reportedBy}</div>
          </div>
        ))}
      </div>
      </div>
      )}

      {activeTab === 'prospects' && (
        <div className="prospects-content animate-fade-in">
          <div className="prospect-summary-row">
            <div className="dist-summary-card">
              <span className="summary-val">{prospects.length}</span>
              <span className="summary-label">Total Prospects</span>
            </div>
            <div className="dist-summary-card">
              <span className="summary-val">₹{prospects.reduce((s, p) => s + p.estimatedTurnover, 0).toLocaleString()}</span>
              <span className="summary-label">Pipeline Value</span>
            </div>
            <button className="btn-primary" style={{ marginLeft: 'auto', alignSelf: 'center' }}>
              <UserPlus size={16} /> Add Prospect
            </button>
          </div>

          <div className="prospect-kanban">
            {['identified', 'meeting-done', 'credit-check', 'onboarded'].map(stage => {
              const stageProspects = prospects.filter(p => p.stage === stage);
              const stageLabels: Record<string, string> = {
                'identified': 'Identified',
                'meeting-done': 'Meeting Done',
                'credit-check': 'Credit Check',
                'onboarded': 'Onboarded'
              };
              
              return (
                <div key={stage} className="kanban-column">
                  <div className="kanban-col-header">
                    <h4>{stageLabels[stage]}</h4>
                    <span className="kanban-count">{stageProspects.length}</span>
                  </div>
                  <div className="kanban-cards">
                    {stageProspects.map(pros => (
                      <div key={pros.id} className="prospect-card card">
                        <h5>{pros.name}</h5>
                        <p className="pros-meta"><MapPin size={12}/> {pros.territory}</p>
                        <div className="pros-value">₹{(pros.estimatedTurnover / 100000).toFixed(1)}L Est. Turnover</div>
                        <div className="pros-footer">
                          <span className="pros-days">{pros.daysInStage} days in stage</span>
                          <span className="pros-assignee">{pros.assignedTo}</span>
                        </div>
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
