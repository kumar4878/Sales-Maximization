import { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { FieldTeamMember, MonthlyDigest, ProductLaunch, CategoryMixInsight, DigitalAdoptionMetric } from '../data/mockData';
import { Trophy, Medal, Star, TrendingUp, Calendar, DollarSign, Users, Target, Zap, Package, BarChart3, Award, Download, Rocket, PieChart, AlertTriangle, Smartphone, Wifi, WifiOff } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import './Reports.css';

type TabType = 'rnr' | 'digest' | 'launch' | 'category' | 'adoption';

export function Reports() {
  const [activeTab, setActiveTab] = useState<TabType>('rnr');
  const [fieldTeam, setFieldTeam] = useState<FieldTeamMember[]>([]);
  const [digests, setDigests] = useState<MonthlyDigest[]>([]);
  const [launches, setLaunches] = useState<ProductLaunch[]>([]);
  const [categoryMix, setCategoryMix] = useState<CategoryMixInsight[]>([]);
  const [adoption, setAdoption] = useState<DigitalAdoptionMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedMonth, setExpandedMonth] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const [ft, md, l, cm, da] = await Promise.all([
        api.getFieldTeam(),
        api.getMonthlyDigests(),
        api.getProductLaunches(),
        api.getCategoryMix(),
        api.getDigitalAdoptionMetrics(),
      ]);
      setFieldTeam(ft);
      setDigests(md);
      setLaunches(l);
      setCategoryMix(cm);
      setAdoption(da);
      setLoading(false);
    }
    load();
  }, []);

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy size={20} className="rank-gold" />;
    if (rank === 2) return <Medal size={20} className="rank-silver" />;
    if (rank === 3) return <Medal size={20} className="rank-bronze" />;
    return <Star size={16} className="rank-default" />;
  };

  const getRankClass = (rank: number) => {
    if (rank === 1) return 'rank-1';
    if (rank === 2) return 'rank-2';
    if (rank === 3) return 'rank-3';
    return '';
  };

  if (loading) return <div className="dashboard-loading"><div className="spinner"></div><p>Loading reports...</p></div>;

  return (
    <div className="reports-page animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Reports & Performance</h1>
          <p className="page-subtitle">R&R metrics, leaderboards, and monthly performance digests</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="ft-tabs">
        <button className={`ft-tab ${activeTab === 'rnr' ? 'active' : ''}`} onClick={() => setActiveTab('rnr')}>
          <Trophy size={16} />
          <span>R&R Metrics</span>
        </button>
        <button className={`ft-tab ${activeTab === 'digest' ? 'active' : ''}`} onClick={() => setActiveTab('digest')}>
          <Calendar size={16} />
          <span>Monthly Digest</span>
        </button>
        <button className={`ft-tab ${activeTab === 'launch' ? 'active' : ''}`} onClick={() => setActiveTab('launch')}>
          <Rocket size={16} />
          <span>Launch Tracker</span>
        </button>
        <button className={`ft-tab ${activeTab === 'category' ? 'active' : ''}`} onClick={() => setActiveTab('category')}>
          <PieChart size={16} />
          <span>Category Mix</span>
        </button>
        <button className={`ft-tab ${activeTab === 'adoption' ? 'active' : ''}`} onClick={() => setActiveTab('adoption')}>
          <Smartphone size={16} />
          <span>Digital Adoption</span>
        </button>
      </div>

      {/* R&R Metrics Tab */}
      {activeTab === 'rnr' && (
        <div className="rnr-content animate-fade-in">
          {/* Podium */}
          <div className="podium-section">
            {fieldTeam.slice(0, 3).map(member => (
              <div key={member.id} className={`podium-card card ${getRankClass(member.rank)}`}>
                <div className="podium-rank">{getRankIcon(member.rank)}</div>
                <div className="podium-avatar">{member.name.charAt(0)}{member.name.split(' ')[1]?.charAt(0)}</div>
                <h3>{member.name}</h3>
                <span className="podium-role">{member.role} • {member.territory}</span>
                <div className="podium-stat-primary">
                  <span className="podium-val">₹{(member.revenueGenerated / 1000).toFixed(0)}K</span>
                  <span className="podium-label">Revenue</span>
                </div>
              </div>
            ))}
          </div>

          {/* Full Leaderboard */}
          <div className="leaderboard-card card">
            <div className="chart-header">
              <h3><Award size={18} className="text-primary" /> Full Leaderboard</h3>
              <span className="badge-subtitle">Performance metrics</span>
            </div>
            <div className="leaderboard-table-wrap">
              <table className="leaderboard-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Name</th>
                    <th>Role</th>
                    <th>Territory</th>
                    <th>Visits</th>
                    <th>Conversion</th>
                    <th>Orders</th>
                    <th>Schemes</th>
                    <th>Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {fieldTeam.map(member => (
                    <tr key={member.id} className={getRankClass(member.rank)}>
                      <td className="rank-cell">
                        {getRankIcon(member.rank)}
                        <span>#{member.rank}</span>
                      </td>
                      <td className="td-name">{member.name}</td>
                      <td><span className="role-badge">{member.role}</span></td>
                      <td>{member.territory}</td>
                      <td>
                        <div className="visit-progress">
                          <span>{member.visitsCompleted}/{member.visitsTarget}</span>
                          <div className="mini-bar-bg">
                            <div className="mini-bar-fill" style={{ width: `${(member.visitsCompleted / member.visitsTarget) * 100}%` }}></div>
                          </div>
                        </div>
                      </td>
                      <td><span className="growth-badge positive">{member.conversionRate}%</span></td>
                      <td className="td-value">{member.ordersInfluenced}</td>
                      <td className="td-value">{member.schemesAchieved}</td>
                      <td className="td-value">₹{(member.revenueGenerated / 1000).toFixed(0)}K</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Monthly Digest Tab */}
      {activeTab === 'digest' && (
        <div className="digest-content animate-fade-in">
          <div className="digest-list">
            {digests.map(digest => {
              const isExpanded = expandedMonth === digest.month;
              return (
                <div key={digest.month} className="digest-card card" onClick={() => setExpandedMonth(isExpanded ? null : digest.month)}>
                  <div className="digest-header">
                    <div className="digest-month-info">
                      <Calendar size={18} className="text-primary" />
                      <div>
                        <h3>{digest.month} {digest.year}</h3>
                        <p className="digest-summary-text">
                          ₹{(digest.totalSales / 1000).toFixed(0)}K sales • {digest.orderCount} orders • {digest.schemesAchieved} schemes achieved
                        </p>
                      </div>
                    </div>
                    <button className="btn-icon export-btn" onClick={e => { e.stopPropagation(); }} title="Export">
                      <Download size={16} />
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="digest-expanded animate-fade-in" onClick={e => e.stopPropagation()}>
                      <div className="digest-metrics-grid">
                        <div className="digest-metric">
                          <DollarSign size={18} className="text-primary" />
                          <div>
                            <span className="dm-val">₹{(digest.totalSales / 1000).toFixed(0)}K</span>
                            <span className="dm-label">Total Sales</span>
                          </div>
                        </div>
                        <div className="digest-metric">
                          <BarChart3 size={18} className="text-success" />
                          <div>
                            <span className="dm-val">₹{digest.avgBasketValue.toLocaleString()}</span>
                            <span className="dm-label">Avg Basket</span>
                          </div>
                        </div>
                        <div className="digest-metric">
                          <Users size={18} className="text-primary" />
                          <div>
                            <span className="dm-val">{digest.topDistributor}</span>
                            <span className="dm-label">Top Distributor</span>
                          </div>
                        </div>
                        <div className="digest-metric">
                          <Target size={18} className="text-success" />
                          <div>
                            <span className="dm-val">{digest.schemesAchieved}</span>
                            <span className="dm-label">Schemes Hit</span>
                          </div>
                        </div>
                        <div className="digest-metric">
                          <TrendingUp size={18} style={{ color: 'var(--color-warning-dark)' }} />
                          <div>
                            <span className="dm-val">{digest.creditHealthPct}%</span>
                            <span className="dm-label">Credit Health</span>
                          </div>
                        </div>
                        <div className="digest-metric">
                          <Zap size={18} style={{ color: '#06b6d4' }} />
                          <div>
                            <span className="dm-val">{digest.smtConversion}%</span>
                            <span className="dm-label">SMT Conversion</span>
                          </div>
                        </div>
                        <div className="digest-metric">
                          <Package size={18} className="text-primary" />
                          <div>
                            <span className="dm-val">{digest.rangeComplianceAvg}%</span>
                            <span className="dm-label">Range Compliance</span>
                          </div>
                        </div>
                        <div className="digest-metric incentive-metric">
                          <Award size={18} />
                          <div>
                            <span className="dm-val">₹{(digest.incentivePayout / 1000).toFixed(0)}K</span>
                            <span className="dm-label">Incentive Payout</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
      {/* Launch Tracker Tab */}
      {activeTab === 'launch' && (
        <div className="launch-content animate-fade-in">
          <div className="ft-summary-row">
            <div className="ft-summary-card">
              <span className="ft-sum-val">{launches.length}</span>
              <span className="ft-sum-label">Active Launches</span>
            </div>
            <div className="ft-summary-card">
              <span className="ft-sum-val">{Math.round(launches.reduce((s, l) => s + l.day30Penetration, 0) / launches.length)}%</span>
              <span className="ft-sum-label">Avg 30-Day Penetration</span>
            </div>
          </div>
          
          <div className="launch-grid">
            {launches.map(launch => (
              <div key={launch.id} className="launch-card card">
                <div className="launch-header">
                  <div>
                    <h3>{launch.skuName}</h3>
                    <span className="launch-category">{launch.category} • Launched {launch.launchDate}</span>
                  </div>
                  <span className={`launch-status status-${launch.status}`}>{launch.status}</span>
                </div>
                
                <div className="penetration-metrics">
                  <div className="pen-metric">
                    <span>Day 7</span>
                    <strong>{launch.day7Penetration}%</strong>
                  </div>
                  <div className="pen-metric">
                    <span>Day 30</span>
                    <strong>{launch.day30Penetration}%</strong>
                  </div>
                  <div className="pen-metric">
                    <span>Target</span>
                    <strong>{launch.targetPenetration}%</strong>
                  </div>
                </div>

                <div className="launch-progress">
                  <div className="launch-progress-bar">
                    <div className="launch-progress-fill" style={{ width: `${(launch.day30Penetration / launch.targetPenetration) * 100}%` }}></div>
                  </div>
                </div>

                <div className="launch-details">
                  <div className="launch-detail-section">
                    <h5><AlertTriangle size={14} className="text-warning" /> Not Yet Stocked By</h5>
                    <div className="tags">
                      {launch.notYetStocked.map((d, i) => <span key={i} className="missing-tag">{d}</span>)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category Mix Tab */}
      {activeTab === 'category' && (
        <div className="category-content animate-fade-in">
          <div className="category-grid">
            {categoryMix.map(mix => (
              <div key={mix.distributorId} className="mix-card card">
                <div className="mix-header">
                  <div>
                    <h3>{mix.distributorName}</h3>
                    <span className="mix-meta">{mix.territory}</span>
                  </div>
                  <div className={`compliance-score score-${mix.complianceScore >= 80 ? 'good' : mix.complianceScore >= 50 ? 'avg' : 'poor'}`}>
                    {mix.complianceScore}% Match
                  </div>
                </div>

                <div className="mix-bars">
                  {mix.actualMix.map((cat, i) => {
                    const bench = mix.benchmarkMix.find(b => b.category === cat.category)?.pct || 0;
                    return (
                      <div key={i} className="mix-bar-row">
                        <span className="mix-cat-name">{cat.category}</span>
                        <div className="mix-bar-track">
                          <div className="mix-bar-actual" style={{ width: `${cat.pct}%` }}></div>
                          <div className="mix-bar-marker" style={{ left: `${bench}%` }} title={`Benchmark: ${bench}%`}></div>
                        </div>
                        <span className="mix-cat-pct">{cat.pct}%</span>
                      </div>
                    );
                  })}
                </div>

                <div className="mix-insights">
                  {mix.overIndexed.length > 0 && (
                    <div className="insight-row text-warning">
                      <strong>Over-indexed:</strong> {mix.overIndexed.join(', ')}
                    </div>
                  )}
                  {mix.underIndexed.length > 0 && (
                    <div className="insight-row text-danger">
                      <strong>Under-indexed:</strong> {mix.underIndexed.join(', ')}
                    </div>
                  )}
                </div>

                {mix.suggestedSKUs.length > 0 && (
                  <div className="mix-suggestions">
                    <h5>Suggested SKUs to Balance Mix</h5>
                    <div className="tags">
                      {mix.suggestedSKUs.map((sku, i) => (
                        <span key={i} className="missing-tag">{sku.skuName}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Digital Adoption Tab */}
      {activeTab === 'adoption' && (
        <div className="adoption-content animate-fade-in">
          {/* Summary KPIs */}
          <div className="adoption-summary-grid">
            <div className="adoption-kpi-card">
              <Smartphone size={22} className="text-primary" />
              <div>
                <span className="adoption-kpi-val">
                  {adoption.length > 0 ? Math.round(adoption.reduce((s, a) => s + a.digitalPct, 0) / adoption.length) : 0}%
                </span>
                <span className="adoption-kpi-label">Avg. Digital Order %</span>
              </div>
            </div>
            <div className="adoption-kpi-card">
              <Wifi size={22} className="text-success" />
              <div>
                <span className="adoption-kpi-val">{adoption.filter(a => a.digitalPct >= 70).length}</span>
                <span className="adoption-kpi-label">High Adopters (≥70%)</span>
              </div>
            </div>
            <div className="adoption-kpi-card">
              <WifiOff size={22} className="text-danger" />
              <div>
                <span className="adoption-kpi-val">{adoption.filter(a => a.digitalPct < 30).length}</span>
                <span className="adoption-kpi-label">Low Adopters (&lt;30%)</span>
              </div>
            </div>
            <div className="adoption-kpi-card">
              <Users size={22} style={{ color: '#06b6d4' }} />
              <div>
                <span className="adoption-kpi-val">{adoption.reduce((s, a) => s + a.appLoginsThisMonth, 0)}</span>
                <span className="adoption-kpi-label">App Logins This Month</span>
              </div>
            </div>
          </div>

          {/* Trend Chart */}
          <div className="adoption-chart-card card">
            <div className="chart-header">
              <h3><TrendingUp size={18} className="text-primary" /> Digital Adoption Trend</h3>
              <span className="badge-subtitle">Avg. digital order % over 6 months</span>
            </div>
            <div className="chart-body">
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'].map((month, idx) => ({
                  month,
                  avgDigital: adoption.length > 0
                    ? Math.round(adoption.reduce((s, a) => s + (a.adoptionTrend[idx] || 0), 0) / adoption.length)
                    : 0,
                }))}>
                  <defs>
                    <linearGradient id="adoptGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} domain={[0, 100]} unit="%" />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid var(--color-border)' }} />
                  <Area type="monotone" dataKey="avgDigital" stroke="#2563eb" strokeWidth={2.5} fill="url(#adoptGrad)" name="Digital %" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Per-distributor table */}
          <div className="adoption-table-card card">
            <div className="chart-header">
              <h3><BarChart3 size={18} className="text-primary" /> Distributor Adoption Details</h3>
              <span className="badge-subtitle">Sorted by digital adoption %</span>
            </div>
            <div className="leaderboard-table-wrap">
              <table className="leaderboard-table">
                <thead>
                  <tr>
                    <th>Distributor</th>
                    <th>Region</th>
                    <th>Digital %</th>
                    <th>Digital / Manual</th>
                    <th>App Logins</th>
                    <th>Features Used</th>
                    <th>Last Login</th>
                  </tr>
                </thead>
                <tbody>
                  {adoption.map(a => (
                    <tr key={a.distributorId}>
                      <td className="td-name">{a.distributorName}</td>
                      <td><span className="region-badge">{a.region}</span></td>
                      <td>
                        <div className="adoption-bar-cell">
                          <div className="adoption-mini-bar">
                            <div
                              className="adoption-mini-fill"
                              style={{
                                width: `${a.digitalPct}%`,
                                background: a.digitalPct >= 70 ? 'var(--color-success)' : a.digitalPct >= 40 ? 'var(--color-warning)' : 'var(--color-danger)',
                              }}
                            ></div>
                          </div>
                          <span className={`adoption-pct ${a.digitalPct >= 70 ? 'text-success' : a.digitalPct >= 40 ? 'text-warning' : 'text-danger'}`}>
                            {a.digitalPct}%
                          </span>
                        </div>
                      </td>
                      <td className="td-value">{a.digitalOrders} / {a.manualOrders}</td>
                      <td className="td-value">{a.appLoginsThisMonth}</td>
                      <td>
                        <div className="feature-badges">
                          {a.featuresUsed.length > 0
                            ? a.featuresUsed.map(f => (
                                <span key={f} className="feature-badge">{f}</span>
                              ))
                            : <span className="feature-badge feature-none">none</span>
                          }
                        </div>
                      </td>
                      <td className="td-value">{a.lastLoginDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
