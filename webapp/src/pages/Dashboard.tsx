import { useState, useEffect } from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, ReferenceLine, BarChart, Bar } from 'recharts';
import { TrendingUp, Users, AlertTriangle, ShoppingCart, Target, Package, Zap, ArrowUpRight, ArrowDownRight, UserPlus, PieChart as PieChartIcon, Activity, Gauge, Trophy, Award, Star, Clock, CreditCard, Shield, Layers, CloudRain, Sprout } from 'lucide-react';
import { api } from '../services/api';
import { mockDistributors, mockRecEvents } from '../data/mockData';
import type { RevenuePulse, GamificationEntry, WeatherAlert, InventoryForecastLive } from '../data/mockData';
import './Dashboard.css';



export function Dashboard() {
  const [metrics, setMetrics] = useState<any>(null);
  const [growthData, setGrowthData] = useState<any>(null);
  const [revenuePulse, setRevenuePulse] = useState<RevenuePulse | null>(null);
  const [gamification, setGamification] = useState<GamificationEntry[]>([]);
  const [weatherAlerts, setWeatherAlerts] = useState<WeatherAlert[]>([]);
  const [inventoryForecasts, setInventoryForecasts] = useState<InventoryForecastLive[]>([]);
  const [regionFilter, setRegionFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [data, growth, pulse, gamify, weather, invForecast] = await Promise.all([
        api.getDashboardMetrics(),
        api.getGrowthAnalytics(),
        api.getRevenuePulse(),
        api.getGamificationData(),
        api.getWeatherAlerts(),
        api.getInventoryForecasts(),
      ]);
      setMetrics(data);
      setGrowthData(growth);
      setRevenuePulse(pulse);
      setGamification(gamify);
      setWeatherAlerts(weather);
      setInventoryForecasts(invForecast);
      setLoading(false);
    }
    load();
  }, []);

  const regions = ['All', 'North-West', 'Central', 'South', 'East'];

  // Sales trend data from all distributors aggregated by month
  const salesTrendData = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'].map(month => {
    const filtered = regionFilter === 'All'
      ? mockDistributors
      : mockDistributors.filter(d => d.region === regionFilter);
    const total = filtered.reduce((sum, d) => {
      const ms = d.monthlySales.find(m => m.month === month);
      return sum + (ms?.value || 0);
    }, 0);
    return { month, value: Math.round(total / 1000) };
  });

  // Credit distribution for pie chart
  const creditPieData = [
    { name: 'Healthy (<60%)', value: mockDistributors.filter(d => (d.creditUtilized / d.creditLimit) < 0.6).length },
    { name: 'Moderate (60-80%)', value: mockDistributors.filter(d => { const r = d.creditUtilized / d.creditLimit; return r >= 0.6 && r < 0.8; }).length },
    { name: 'High (80-90%)', value: mockDistributors.filter(d => { const r = d.creditUtilized / d.creditLimit; return r >= 0.8 && r < 0.9; }).length },
    { name: 'Critical (>90%)', value: mockDistributors.filter(d => (d.creditUtilized / d.creditLimit) >= 0.9).length },
  ].filter(d => d.value > 0);

  const PIE_COLORS = ['#10b981', '#f59e0b', '#f97316', '#ef4444'];

  if (loading || !metrics) return (
    <div className="dashboard-loading">
      <div className="spinner"></div>
      <p>Loading dashboard insights...</p>
    </div>
  );

  return (
    <div className="dashboard-container animate-fade-in">
      <div className="dashboard-header">
        <div>
          <h1>Management Insights</h1>
          <p className="dashboard-subtitle">Real-time performance analytics & alerts</p>
        </div>
        <div className="header-filters">
          <select value={regionFilter} onChange={e => setRegionFilter(e.target.value)} className="filter-select">
            {regions.map(r => <option key={r} value={r}>{r === 'All' ? 'All Regions' : r}</option>)}
          </select>
        </div>
      </div>
      {/* ─── Phase 4: Weather Alerts ─── */}
      {weatherAlerts.length > 0 && (
        <div className="weather-alerts-container">
          {weatherAlerts.map(alert => (
            <div key={alert.id} className={`weather-alert-card bg-${alert.severity}`}>
              <div className="weather-icon">
                {alert.alertType === 'excess-rain' ? '🌧️' : alert.alertType === 'drought' ? '☀️' : alert.alertType === 'pest-pressure' ? '🐛' : '❄️'}
              </div>
              <div className="weather-content">
                <h4 style={{ textTransform: 'capitalize' }}>{alert.district} — {alert.alertType.replace('-', ' ')}</h4>
                <p><strong>Impact:</strong> {alert.message}</p>
                <div className="weather-actions">
                  <span className="push-label">Push SKUs:</span>
                  <div className="push-tags">
                    {alert.recommendedSKUs.map(sku => (
                      <span key={sku} className="push-tag">{sku}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ═══ REVENUE PULSE — Live Metrics ═══ */}
      {revenuePulse && (
        <div className="revenue-pulse-section">
          <div className="pulse-header">
            <div className="pulse-title-row">
              <Gauge size={20} className="text-primary" />
              <h2>Revenue Pulse</h2>
              <span className="pulse-live-badge">● LIVE</span>
            </div>
          </div>
          <div className="pulse-cards">
            <div className="pulse-card pulse-today">
              <div className="pulse-card-label"><Clock size={14} /> Today</div>
              <div className="pulse-card-value">₹{(revenuePulse.today / 1000).toFixed(1)}K</div>
              <div className={`pulse-card-trend ${revenuePulse.today > revenuePulse.yesterday ? 'positive' : 'negative'}`}>
                {revenuePulse.today > revenuePulse.yesterday ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                {Math.round(((revenuePulse.today - revenuePulse.yesterday) / revenuePulse.yesterday) * 100)}% vs yesterday
              </div>
            </div>
            <div className="pulse-card pulse-mtd">
              <div className="pulse-card-label"><Target size={14} /> MTD</div>
              <div className="pulse-card-value">₹{(revenuePulse.mtd / 100000).toFixed(1)}L</div>
              <div className="pulse-card-progress">
                <div className="pulse-bar-track"><div className="pulse-bar-fill" style={{ width: `${Math.min(100, (revenuePulse.mtd / revenuePulse.mtdTarget) * 100)}%` }}></div></div>
                <span>{Math.round((revenuePulse.mtd / revenuePulse.mtdTarget) * 100)}% of ₹{(revenuePulse.mtdTarget / 100000).toFixed(0)}L</span>
              </div>
            </div>
            <div className="pulse-card pulse-qtd">
              <div className="pulse-card-label"><TrendingUp size={14} /> QTD</div>
              <div className="pulse-card-value">₹{(revenuePulse.qtd / 100000).toFixed(1)}L</div>
              <div className="pulse-card-progress">
                <div className="pulse-bar-track"><div className="pulse-bar-fill pulse-bar-qtd" style={{ width: `${Math.min(100, (revenuePulse.qtd / revenuePulse.qtdTarget) * 100)}%` }}></div></div>
                <span>{Math.round((revenuePulse.qtd / revenuePulse.qtdTarget) * 100)}% of ₹{(revenuePulse.qtdTarget / 100000).toFixed(0)}L</span>
              </div>
            </div>
            <div className="pulse-card pulse-risk">
              <div className="pulse-card-label"><Shield size={14} /> Risk Watch</div>
              <div className="pulse-risk-grid">
                <div className="risk-item"><CreditCard size={14} className="text-danger" /><span>{revenuePulse.creditRiskNow} over limit</span></div>
                <div className="risk-item"><Target size={14} className="text-warning" /><span>{revenuePulse.schemeCountdown.length} near slab</span></div>
              </div>
            </div>
          </div>
          <div className="pulse-zone-table">
            <table className="data-table zone-table">
              <thead><tr><th>Zone</th><th>Today</th><th>MTD</th><th>Target</th><th>Status</th></tr></thead>
              <tbody>
                {revenuePulse.byZone.map(z => (
                  <tr key={z.zone}>
                    <td className="td-name">{z.zone}</td>
                    <td>₹{(z.today / 1000).toFixed(0)}K</td>
                    <td className="td-value">₹{(z.mtd / 100000).toFixed(1)}L</td>
                    <td>₹{(z.target / 100000).toFixed(1)}L</td>
                    <td><span className={`traffic-light traffic-${z.status}`}>{z.status === 'green' ? '● On Track' : z.status === 'amber' ? '● At Risk' : '● Behind'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* KPI Metrics Row */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon bg-primary-light text-primary"><TrendingUp size={22} /></div>
          <div className="metric-info">
            <span className="metric-label">Total Revenue (YTD)</span>
            <span className="metric-value">₹{(metrics.totalRevenue / 1000).toFixed(1)}K</span>
            <span className="metric-trend text-success"><ArrowUpRight size={14} /> +14% vs LY</span>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon bg-success-light text-success"><Users size={22} /></div>
          <div className="metric-info">
            <span className="metric-label">Active Distributors</span>
            <span className="metric-value">{metrics.activeDistributors}<span className="metric-total">/{metrics.totalDistributors}</span></span>
            <span className="metric-trend text-success"><ArrowUpRight size={14} /> +{metrics.newThisMonth} this month</span>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon bg-warning-light" style={{ color: 'var(--color-warning-dark)' }}><ShoppingCart size={22} /></div>
          <div className="metric-info">
            <span className="metric-label">Avg. Basket Value</span>
            <span className="metric-value">₹{metrics.avgBasket.toLocaleString()}</span>
            <span className="metric-trend text-success"><ArrowUpRight size={14} /> Attach rate 62%</span>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon bg-danger-light text-danger"><AlertTriangle size={22} /></div>
          <div className="metric-info">
            <span className="metric-label">At-Risk Distributors</span>
            <span className="metric-value">{metrics.atRiskDistributors}</span>
            <span className="metric-trend text-danger"><ArrowDownRight size={14} /> Action Required</span>
          </div>
        </div>
      </div>

      {/* Secondary KPIs */}
      <div className="metrics-grid metrics-grid-sm">
        <div className="metric-card-sm">
          <Target size={18} className="text-primary" />
          <div>
            <span className="metric-sm-label">Scheme Achievement</span>
            <span className="metric-sm-value">{metrics.schemeAchievementRate}%</span>
          </div>
        </div>
        <div className="metric-card-sm">
          <Package size={18} className="text-success" />
          <div>
            <span className="metric-sm-label">Range Compliance</span>
            <span className="metric-sm-value">{metrics.avgRangeCompliance}%</span>
          </div>
        </div>
        <div className="metric-card-sm">
          <Zap size={18} style={{ color: '#06b6d4' }} />
          <div>
            <span className="metric-sm-label">SMT Conversion</span>
            <span className="metric-sm-value">{metrics.conversionRate}%</span>
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="charts-grid">
        <div className="chart-card card">
          <div className="chart-header">
            <h3>Sales Trend by Region</h3>
            <span className="badge-subtitle">₹ in Thousands</span>
          </div>
          <div className="chart-body">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={salesTrendData}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid var(--color-border)' }} />
                <ReferenceLine y={450} stroke="var(--color-warning-dark)" strokeDasharray="3 3" strokeWidth={1} label={{ position: 'insideTopLeft', value: 'High Sales Threshold', fill: 'var(--color-warning-dark)', fontSize: 10 }} />
                <ReferenceLine y={250} stroke="var(--color-danger-dark)" strokeDasharray="3 3" strokeWidth={1} label={{ position: 'insideTopLeft', value: 'Low Sales Anomaly', fill: 'var(--color-danger-dark)', fontSize: 10 }} />
                <Area type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={2.5} fill="url(#areaGrad)" name="Sales (₹K)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card card">
          <div className="chart-header">
            <h3>Credit Health Distribution</h3>
            <span className="badge-subtitle">Distributors by utilization band</span>
          </div>
          <div className="chart-body pie-chart-body">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={creditPieData} cx="50%" cy="50%" innerRadius={65} outerRadius={100} paddingAngle={4} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {creditPieData.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Gainers & Decliners + Top Products */}
      <div className="charts-grid charts-grid-3">
        <div className="chart-card card">
          <div className="chart-header">
            <h3><ArrowUpRight size={18} className="text-success" /> Top Gainers</h3>
            <span className="badge-subtitle">MoM growth</span>
          </div>
          <div className="table-body">
            <table className="data-table">
              <thead>
                <tr><th>Distributor</th><th>Region</th><th>Growth</th></tr>
              </thead>
              <tbody>
                {metrics.topGainers.filter((_: any, i: number) => i < 5).map((d: any) => (
                  <tr key={d.id}>
                    <td className="td-name">{d.name}</td>
                    <td><span className="region-badge">{d.region}</span></td>
                    <td><span className={`growth-badge ${d.growth >= 0 ? 'positive' : 'negative'}`}>{d.growth > 0 ? '+' : ''}{d.growth}%</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="chart-card card">
          <div className="chart-header">
            <h3><ArrowDownRight size={18} className="text-danger" /> Decliners</h3>
            <span className="badge-subtitle">MoM decline</span>
          </div>
          <div className="table-body">
            <table className="data-table">
              <thead>
                <tr><th>Distributor</th><th>Region</th><th>Growth</th></tr>
              </thead>
              <tbody>
                {metrics.topDecliners.filter((_: any, i: number) => i < 5).map((d: any) => (
                  <tr key={d.id}>
                    <td className="td-name">{d.name}</td>
                    <td><span className="region-badge">{d.region}</span></td>
                    <td><span className={`growth-badge ${d.growth >= 0 ? 'positive' : 'negative'}`}>{d.growth > 0 ? '+' : ''}{d.growth}%</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="chart-card card">
          <div className="chart-header">
            <h3><Package size={18} className="text-primary" /> Top Products</h3>
            <span className="badge-subtitle">By revenue</span>
          </div>
          <div className="table-body">
            <table className="data-table">
              <thead>
                <tr><th>Product</th><th>Qty</th><th>Revenue</th></tr>
              </thead>
              <tbody>
                {metrics.topProducts.map((p: any) => (
                  <tr key={p.id}>
                    <td className="td-name">{p.name}</td>
                    <td>{p.totalQty}</td>
                    <td className="td-value">₹{(p.totalRevenue / 1000).toFixed(1)}K</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Funnel & Range Champions */}
      <div className="charts-grid">
        <div className="funnel-section card" style={{ marginBottom: 0 }}>
          <div className="chart-header">
            <h3><Zap size={18} style={{ color: '#06b6d4' }} /> SMT Recommendation Funnel</h3>
            <span className="badge-subtitle">Event tracking & ROI</span>
          </div>
          <div className="funnel-grid">
            <div className="funnel-step">
              <div className="funnel-value">{metrics.recsShown}</div>
              <div className="funnel-label">Shown</div>
            </div>
            <div className="funnel-arrow">→</div>
            <div className="funnel-step">
              <div className="funnel-value">{mockRecEvents.filter(e => e.clicked).length}</div>
              <div className="funnel-label">Clicked</div>
            </div>
            <div className="funnel-arrow">→</div>
            <div className="funnel-step">
              <div className="funnel-value">{metrics.recsAccepted}</div>
              <div className="funnel-label">Accepted</div>
            </div>
            <div className="funnel-arrow">→</div>
            <div className="funnel-step highlight">
              <div className="funnel-value">{metrics.conversionRate}%</div>
              <div className="funnel-label">Conversion</div>
            </div>
          </div>
        </div>

        <div className="chart-card card" style={{ marginBottom: 0 }}>
          <div className="chart-header">
            <h3><Package size={18} className="text-success" /> Range Champions</h3>
            <span className="badge-subtitle">Top range compliance drivers</span>
          </div>
          <div className="table-body">
            <table className="data-table">
              <thead>
                <tr><th>Distributor</th><th>Region</th><th>Compliance</th></tr>
              </thead>
              <tbody>
                {mockDistributors.slice().sort((a,b) => b.rangeCompliance - a.rangeCompliance).map((d: any, i: number) => i < 4 ? (
                  <tr key={d.id}>
                    <td className="td-name">{d.name}</td>
                    <td><span className="region-badge">{d.region}</span></td>
                    <td><span className="growth-badge positive">{d.rangeCompliance}%</span></td>
                  </tr>
                ) : null)}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Growth Analytics Section (Phase 2: FR-008, FR-011, FR-012) */}
      {growthData && (
        <>
          <div className="section-divider">
            <h2 className="section-title"><Activity size={20} className="text-primary" /> Growth Analytics</h2>
            <p className="section-subtitle">New additions, customer acquisition, and market share insights</p>
          </div>

          <div className="charts-grid charts-grid-3">
            {/* FR-008: New Distributor Additions */}
            <div className="chart-card card">
              <div className="chart-header">
                <h3><UserPlus size={18} className="text-success" /> New Distributor Additions</h3>
                <span className="badge-subtitle">Current vs Prior Year</span>
              </div>
              <div className="chart-body">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={growthData.currentYearAdditions}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid var(--color-border)' }} />
                    <Bar dataKey="current" fill="var(--color-primary)" radius={[4, 4, 0, 0]} name="2026" />
                    <Bar dataKey="prior" fill="rgba(37, 99, 235, 0.25)" radius={[4, 4, 0, 0]} name="2025" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* FR-011: New Customer Additions by TM */}
            <div className="chart-card card">
              <div className="chart-header">
                <h3><Users size={18} className="text-primary" /> Customer Additions by TM</h3>
                <span className="badge-subtitle">vs monthly target</span>
              </div>
              <div className="table-body">
                <table className="data-table">
                  <thead>
                    <tr><th>TM</th><th>Territory</th><th>New</th><th>Target</th><th>%</th></tr>
                  </thead>
                  <tbody>
                    {growthData.newCustomersByTM.map((tm: any) => (
                      <tr key={tm.id}>
                        <td className="td-name">{tm.name}</td>
                        <td><span className="region-badge">{tm.territory}</span></td>
                        <td className="td-value">{tm.newCustomers}</td>
                        <td>{tm.target}</td>
                        <td><span className={`growth-badge ${tm.newCustomers >= tm.target ? 'positive' : 'negative'}`}>{Math.round((tm.newCustomers / tm.target) * 100)}%</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* FR-012: Market Share Proxy */}
            <div className="chart-card card">
              <div className="chart-header">
                <h3><PieChartIcon size={18} style={{ color: '#06b6d4' }} /> Market Share Proxy</h3>
                <span className="badge-subtitle">Share-of-wallet avg: {growthData.avgMarketShare}%</span>
              </div>
              <div className="chart-body pie-chart-body">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={growthData.marketShareData.map((d: any) => ({ name: d.name, value: d.shareOfWallet }))}
                      cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3}
                      dataKey="value"
                      label={({ name, value }: any) => `${name.split(' ')[0]}: ${value}%`}
                    >
                      {growthData.marketShareData.map((_: any, idx: number) => (
                        <Cell key={idx} fill={['#2563eb', '#06b6d4', '#0891b2', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#64748b'][idx % 8]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ═══ GAMIFICATION & LEADERBOARD ═══ */}
      {gamification.length > 0 && (
        <>
          <div className="section-divider">
            <h2 className="section-title"><Trophy size={20} className="text-primary" /> Gamification Leaderboard</h2>
            <p className="section-subtitle">Points, badges & distributor engagement rankings</p>
          </div>
          <div className="charts-grid">
            <div className="chart-card card gamification-board">
              <div className="chart-header">
                <h3><Award size={18} className="text-primary" /> Monthly Leaderboard</h3>
                <span className="badge-subtitle">Top performers by engagement points</span>
              </div>
              <div className="table-body">
                <table className="data-table leaderboard-table">
                  <thead>
                    <tr><th>#</th><th>Distributor</th><th>Points</th><th>Trend</th><th>Badges</th></tr>
                  </thead>
                  <tbody>
                    {gamification.map(g => (
                      <tr key={g.distributorId} className={g.rank <= 3 ? 'top-rank' : ''}>
                        <td><span className={`rank-badge rank-${g.rank <= 3 ? g.rank : 'default'}`}>{g.rank}</span></td>
                        <td className="td-name">{g.distributorName}</td>
                        <td className="td-value">{g.totalPoints.toLocaleString()}</td>
                        <td>
                          {g.rankChange > 0 && <span className="growth-badge positive">▲ {g.rankChange}</span>}
                          {g.rankChange < 0 && <span className="growth-badge negative">▼ {Math.abs(g.rankChange)}</span>}
                          {g.rankChange === 0 && <span className="growth-badge neutral">—</span>}
                        </td>
                        <td>
                          <div className="badge-icons">
                            {g.badges.map(b => (
                              <span key={b} className={`gamify-badge badge-${b.toLowerCase().replace(/\s+/g, '-')}`} title={b}>
                                {b === 'Range Champion' && '🏆'}
                                {b === 'Scheme Achiever' && '⭐'}
                                {b === 'Credit Star' && '💳'}
                                {b === 'Season Opener' && '🌱'}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="chart-card card gamification-breakdown">
              <div className="chart-header">
                <h3><Star size={18} style={{ color: '#f59e0b' }} /> Points Breakdown — Top 3</h3>
                <span className="badge-subtitle">Where leaders earn their points</span>
              </div>
              <div className="chart-body">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={gamification.slice(0, 3).map(g => ({ name: g.distributorName.split(' ')[0], ...Object.fromEntries(g.breakdown.map(b => [b.category, b.points])) }))} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--color-border)" />
                    <XAxis type="number" axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} width={80} />
                    <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid var(--color-border)' }} />
                    <Bar dataKey="Order Value" stackId="a" fill="#2563eb" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="Range Compliance" stackId="a" fill="#06b6d4" />
                    <Bar dataKey="Scheme Achievement" stackId="a" fill="#10b981" />
                    <Bar dataKey="Early Payments" stackId="a" fill="#f59e0b" />
                    <Bar dataKey="App Activity" stackId="a" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ═══ AI INVENTORY INTELLIGENCE (Goal 2) ═══ */}
      {inventoryForecasts.length > 0 && (
        <>
          <div className="section-divider">
            <h2 className="section-title"><Layers size={20} className="text-primary" /> AI Inventory Intelligence</h2>
            <p className="section-subtitle">Live demand forecasting powered by weather, crop cycle & historical data</p>
          </div>

          {/* Summary metrics */}
          <div className="inv-summary-row">
            <div className="inv-summary-card">
              <AlertTriangle size={18} className="text-danger" />
              <div>
                <span className="inv-sum-val">{inventoryForecasts.filter(f => f.stockoutRiskLevel === 'critical').length}</span>
                <span className="inv-sum-label">Critical Stockout Risk</span>
              </div>
            </div>
            <div className="inv-summary-card">
              <TrendingUp size={18} style={{ color: 'var(--color-warning-dark)' }} />
              <div>
                <span className="inv-sum-val">{inventoryForecasts.filter(f => f.stockoutRiskLevel === 'high').length}</span>
                <span className="inv-sum-label">High Risk SKUs</span>
              </div>
            </div>
            <div className="inv-summary-card">
              <Package size={18} className="text-success" />
              <div>
                <span className="inv-sum-val">
                  ₹{Math.abs(inventoryForecasts.filter(f => f.workingCapitalImpact < 0).reduce((s, f) => s + f.workingCapitalImpact, 0) / 1000).toFixed(0)}K
                </span>
                <span className="inv-sum-label">Working Capital at Risk</span>
              </div>
            </div>
            <div className="inv-summary-card">
              <Sprout size={18} style={{ color: '#06b6d4' }} />
              <div>
                <span className="inv-sum-val">{Math.round(inventoryForecasts.reduce((s, f) => s + f.confidence, 0) / inventoryForecasts.length)}%</span>
                <span className="inv-sum-label">Avg. Forecast Confidence</span>
              </div>
            </div>
          </div>

          {/* Forecast Cards */}
          <div className="inv-forecast-grid">
            {inventoryForecasts.map(f => (
              <div key={f.skuId} className={`inv-forecast-card card inv-risk-${f.stockoutRiskLevel}`}>
                <div className="inv-card-header">
                  <div>
                    <h4>{f.skuName}</h4>
                    <span className="inv-category">{f.category} • {f.cropCycleStage}</span>
                  </div>
                  <span className={`inv-risk-badge risk-${f.stockoutRiskLevel}`}>{f.stockoutRiskLevel}</span>
                </div>

                <div className="inv-stock-row">
                  <div className="inv-stock-item">
                    <span className="inv-stock-label">Current Stock</span>
                    <span className="inv-stock-val">{f.currentStock} units</span>
                  </div>
                  <div className="inv-stock-item">
                    <span className="inv-stock-label">7-Day Demand</span>
                    <span className={`inv-stock-val ${f.forecastDemand7d > f.currentStock * 0.5 ? 'text-danger' : ''}`}>{f.forecastDemand7d} units</span>
                  </div>
                  <div className="inv-stock-item">
                    <span className="inv-stock-label">30-Day Demand</span>
                    <span className={`inv-stock-val ${f.forecastDemand30d > f.currentStock ? 'text-danger' : ''}`}>{f.forecastDemand30d} units</span>
                  </div>
                </div>

                <div className="inv-coverage-bar">
                  <div className="inv-cov-track">
                    <div
                      className="inv-cov-fill"
                      style={{
                        width: `${Math.min(100, (f.currentStock / f.forecastDemand30d) * 100)}%`,
                        background: f.currentStock / f.forecastDemand30d >= 0.7 ? 'var(--color-success)' : f.currentStock / f.forecastDemand30d >= 0.4 ? 'var(--color-warning)' : 'var(--color-danger)',
                      }}
                    ></div>
                  </div>
                  <span className="inv-cov-label">{Math.round((f.currentStock / f.forecastDemand30d) * 100)}% coverage</span>
                </div>

                <div className="inv-meta-row">
                  <div className="inv-data-sources">
                    {f.dataSources.map(ds => (
                      <span key={ds} className="inv-source-tag">
                        {ds === 'Weather API' && <CloudRain size={10} />}
                        {ds === 'Crop Calendar' && <Sprout size={10} />}
                        {ds === 'Historical Sales' && <TrendingUp size={10} />}
                        {ds === 'Pest Pressure Model' && '🐛'}
                        {ds}
                      </span>
                    ))}
                  </div>
                  <span className="inv-confidence">{f.confidence}% conf.</span>
                </div>

                {f.restockRecommendation > 0 && (
                  <div className="inv-restock-alert">
                    <AlertTriangle size={13} /> Restock <strong>{f.restockRecommendation} units</strong> recommended
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

