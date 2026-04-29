import { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { Scheme, SchemeEffectiveness } from '../data/mockData';
import { Gift, Tag, Calendar, MapPin, ChevronRight, Award, Percent, RotateCcw, BarChart3, TrendingUp, Users, Zap } from 'lucide-react';
import './Schemes.css';

export function Schemes() {
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [effectiveness, setEffectiveness] = useState<SchemeEffectiveness[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [data, eff] = await Promise.all([api.getSchemes(), api.getSchemeEffectiveness()]);
      setSchemes(data);
      setEffectiveness(eff);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = filter === 'all' ? schemes : schemes.filter(s => s.status === filter);

  const getStatusStyle = (status: string) => {
    const map: Record<string, { label: string; cls: string }> = {
      active: { label: 'Active', cls: 'sch-active' },
      upcoming: { label: 'Upcoming', cls: 'sch-upcoming' },
      expired: { label: 'Expired', cls: 'sch-expired' },
    };
    return map[status] || map['active'];
  };

  const getTypeIcon = (type: string) => {
    const map: Record<string, React.ReactNode> = {
      slab: <Award size={18} />,
      bundle: <Gift size={18} />,
      booking: <RotateCcw size={18} />,
    };
    return map[type] || <Tag size={18} />;
  };

  const getRewardIcon = (type: string) => {
    if (type === 'gift') return <Gift size={14} />;
    if (type === 'discount') return <Percent size={14} />;
    return <Tag size={14} />;
  };

  if (loading) return <div className="dashboard-loading"><div className="spinner"></div><p>Loading schemes...</p></div>;

  return (
    <div className="schemes-page animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Scheme Management</h1>
          <p className="page-subtitle">Configure and monitor scheme performance across distributors</p>
        </div>
        <div className="header-filters">
          <select value={filter} onChange={e => setFilter(e.target.value)} className="filter-select">
            <option value="all">All Schemes</option>
            <option value="active">Active</option>
            <option value="upcoming">Upcoming</option>
            <option value="expired">Expired</option>
          </select>
        </div>
      </div>

      {/* Summary */}
      <div className="scheme-summary">
        <div className="scheme-summary-card">
          <span className="sch-count">{schemes.filter(s => s.status === 'active').length}</span>
          <span className="sch-label">Active</span>
        </div>
        <div className="scheme-summary-card">
          <span className="sch-count">{schemes.filter(s => s.status === 'upcoming').length}</span>
          <span className="sch-label">Upcoming</span>
        </div>
        <div className="scheme-summary-card">
          <span className="sch-count">{schemes.reduce((s, sch) => s + sch.slabs.length, 0)}</span>
          <span className="sch-label">Total Slabs</span>
        </div>
      </div>

      {/* Scheme Cards */}
      <div className="scheme-grid">
        {filtered.map(scheme => {
          const statusStyle = getStatusStyle(scheme.status);
          return (
            <div key={scheme.id} className="scheme-card card">
              <div className="scheme-card-top">
                <div className="scheme-type-icon">{getTypeIcon(scheme.type)}</div>
                <div className="scheme-title-area">
                  <h3>{scheme.name}</h3>
                  <span className={`sch-status-badge ${statusStyle.cls}`}>{statusStyle.label}</span>
                </div>
              </div>

              <div className="scheme-meta-row">
                <span className="scheme-meta-item">
                  <Calendar size={14} /> {scheme.validFrom} — {scheme.validTo}
                </span>
                <span className="scheme-meta-item">
                  <Tag size={14} /> {scheme.type.charAt(0).toUpperCase() + scheme.type.slice(1)}
                </span>
              </div>

              <div className="scheme-meta-row">
                <span className="scheme-meta-item">
                  <MapPin size={14} /> {scheme.eligibleRegions.join(', ')}
                </span>
              </div>

              <div className="scheme-categories">
                {scheme.eligibleCategories.map(cat => (
                  <span key={cat} className="category-chip">{cat}</span>
                ))}
              </div>

              <div className="scheme-slabs">
                <h4>Slab Structure</h4>
                {scheme.slabs.map((slab, i) => (
                  <div key={i} className="slab-row">
                    <div className="slab-target">
                      <ChevronRight size={14} />
                      <span>₹{slab.targetAmount.toLocaleString()}</span>
                    </div>
                    <div className="slab-reward">
                      {getRewardIcon(slab.rewardType)}
                      <span>{slab.reward}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* ═══ SCHEME EFFECTIVENESS INTELLIGENCE ═══ */}
      {effectiveness.length > 0 && (
        <>
          <div className="eff-section-divider">
            <h2 className="eff-section-title"><BarChart3 size={20} className="text-primary" /> Scheme Effectiveness Intelligence</h2>
            <p className="eff-section-subtitle">ROI analytics, uplift measurement & distributor sensitivity</p>
          </div>

          <div className="eff-summary-row">
            <div className="eff-summary-card">
              <span className="eff-summary-label">Total Investment</span>
              <span className="eff-summary-value">₹{(effectiveness.reduce((s, e) => s + e.schemeCost, 0) / 1000).toFixed(0)}K</span>
            </div>
            <div className="eff-summary-card">
              <span className="eff-summary-label">Incremental Revenue</span>
              <span className="eff-summary-value text-success">₹{(effectiveness.reduce((s, e) => s + (e.schemePeriodSales - e.baselineSales), 0) / 1000).toFixed(0)}K</span>
            </div>
            <div className="eff-summary-card">
              <span className="eff-summary-label">Avg ROI</span>
              <span className="eff-summary-value text-primary">{Math.round(effectiveness.reduce((s, e) => s + e.roi, 0) / effectiveness.length)}%</span>
            </div>
          </div>

          <div className="eff-cards-grid">
            {effectiveness.map(eff => (
              <div key={eff.schemeId} className="eff-card card">
                <div className="eff-card-header">
                  <h3>{eff.schemeName}</h3>
                  <span className={`eff-sensitivity eff-sens-${eff.sensitivitySegment}`}>{eff.sensitivitySegment} response</span>
                </div>
                <div className="eff-metrics-grid">
                  <div className="eff-metric">
                    <TrendingUp size={16} className="text-success" />
                    <div>
                      <span className="eff-metric-value">+{eff.incrementalUplift}%</span>
                      <span className="eff-metric-label">Uplift</span>
                    </div>
                  </div>
                  <div className="eff-metric">
                    <Zap size={16} className="text-primary" />
                    <div>
                      <span className="eff-metric-value">{eff.roi}%</span>
                      <span className="eff-metric-label">ROI</span>
                    </div>
                  </div>
                  <div className="eff-metric">
                    <Users size={16} style={{ color: '#06b6d4' }} />
                    <div>
                      <span className="eff-metric-value">{eff.distributorReach}</span>
                      <span className="eff-metric-label">Reach</span>
                    </div>
                  </div>
                  <div className="eff-metric">
                    <Award size={16} style={{ color: '#f59e0b' }} />
                    <div>
                      <span className="eff-metric-value">{eff.slabAchievementRate}%</span>
                      <span className="eff-metric-label">Slab Hit</span>
                    </div>
                  </div>
                </div>
                <div className="eff-sales-comparison">
                  <div className="eff-bar-row">
                    <span className="eff-bar-label">Baseline</span>
                    <div className="eff-bar-track"><div className="eff-bar-fill eff-baseline" style={{ width: `${(eff.baselineSales / eff.schemePeriodSales) * 100}%` }}></div></div>
                    <span className="eff-bar-value">₹{(eff.baselineSales / 1000).toFixed(0)}K</span>
                  </div>
                  <div className="eff-bar-row">
                    <span className="eff-bar-label">With Scheme</span>
                    <div className="eff-bar-track"><div className="eff-bar-fill eff-scheme" style={{ width: '100%' }}></div></div>
                    <span className="eff-bar-value">₹{(eff.schemePeriodSales / 1000).toFixed(0)}K</span>
                  </div>
                </div>
                <div className="eff-responders">
                  <span className="eff-responders-title">Top Responders</span>
                  {eff.topResponders.map((r, i) => (
                    <div key={i} className="eff-responder-row">
                      <span className="eff-responder-name">{r.distributorName}</span>
                      <span className="growth-badge positive">+{r.uplift}%</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
