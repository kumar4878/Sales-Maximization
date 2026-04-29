import { useState } from 'react';
import { SlidersHorizontal, CreditCard, Bell, GitBranch, Gift, Save, RotateCcw } from 'lucide-react';
import './Settings.css';

export function Settings() {
  const [topN, setTopN] = useState(5);
  const [excludedCategories, setExcludedCategories] = useState<string[]>([]);
  const [creditWarning, setCreditWarning] = useState(80);
  const [creditCritical, setCreditCritical] = useState(95);
  const [overrideEnabled, setOverrideEnabled] = useState(false);
  const [inAppNotifs, setInAppNotifs] = useState(true);
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [whatsappNotifs, setWhatsappNotifs] = useState(false);
  const [digestFrequency, setDigestFrequency] = useState('weekly');
  const [defaultEligibility, setDefaultEligibility] = useState('all-regions');
  const [saved, setSaved] = useState(false);

  const categories = ['Herbicide', 'Insecticide', 'Fungicide', 'Biostimulant'];

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = () => {
    setTopN(5);
    setExcludedCategories([]);
    setCreditWarning(80);
    setCreditCritical(95);
    setOverrideEnabled(false);
    setInAppNotifs(true);
    setEmailNotifs(true);
    setWhatsappNotifs(false);
    setDigestFrequency('weekly');
    setDefaultEligibility('all-regions');
  };

  const toggleCategory = (cat: string) => {
    setExcludedCategories(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const territories = [
    { region: 'North-West', territories: ['Ahmedabad-1', 'Jaipur-1'] },
    { region: 'Central', territories: ['Indore-2', 'Nagpur-2', 'Bhopal-1'] },
    { region: 'South', territories: ['Hyderabad-1', 'Pune-1'] },
    { region: 'East', territories: ['Kolkata-3'] },
  ];

  return (
    <div className="settings-page animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p className="page-subtitle">Configure recommendation engine, credit policies, and notifications</p>
        </div>
        <div className="settings-actions">
          <button className="btn-secondary" onClick={handleReset}><RotateCcw size={16} /> Reset</button>
          <button className="btn-primary" onClick={handleSave}><Save size={16} /> Save Changes</button>
        </div>
      </div>

      {saved && (
        <div className="settings-toast animate-fade-in">
          ✅ Settings saved successfully!
        </div>
      )}

      <div className="settings-grid">
        {/* Recommendation Config */}
        <div className="settings-section card">
          <div className="section-header">
            <SlidersHorizontal size={20} className="text-primary" />
            <h3>Recommendation Config</h3>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Top N Recommendations</label>
              <p className="setting-desc">Number of recommendations shown per category</p>
            </div>
            <div className="setting-control">
              <input
                type="range"
                min={3}
                max={10}
                value={topN}
                onChange={e => setTopN(Number(e.target.value))}
                className="range-slider"
              />
              <span className="range-value">{topN}</span>
            </div>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Category Exclusions</label>
              <p className="setting-desc">Excluded categories will not appear in recommendations</p>
            </div>
            <div className="category-toggles">
              {categories.map(cat => (
                <button
                  key={cat}
                  className={`cat-toggle ${excludedCategories.includes(cat) ? 'excluded' : ''}`}
                  onClick={() => toggleCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Credit Thresholds */}
        <div className="settings-section card">
          <div className="section-header">
            <CreditCard size={20} style={{ color: 'var(--color-warning-dark)' }} />
            <h3>Credit Thresholds</h3>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Warning Level</label>
              <p className="setting-desc">Show warning when credit utilization reaches this %</p>
            </div>
            <div className="setting-control">
              <input
                type="range"
                min={50}
                max={95}
                value={creditWarning}
                onChange={e => setCreditWarning(Number(e.target.value))}
                className="range-slider warning"
              />
              <span className="range-value" style={{ color: 'var(--color-warning-dark)' }}>{creditWarning}%</span>
            </div>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Critical Level</label>
              <p className="setting-desc">Block new orders above this threshold</p>
            </div>
            <div className="setting-control">
              <input
                type="range"
                min={80}
                max={100}
                value={creditCritical}
                onChange={e => setCreditCritical(Number(e.target.value))}
                className="range-slider danger"
              />
              <span className="range-value" style={{ color: 'var(--color-danger)' }}>{creditCritical}%</span>
            </div>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Credit Override Policy</label>
              <p className="setting-desc">Allow managers to override credit limits</p>
            </div>
            <label className="toggle-switch">
              <input type="checkbox" checked={overrideEnabled} onChange={e => setOverrideEnabled(e.target.checked)} />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="settings-section card">
          <div className="section-header">
            <Bell size={20} className="text-primary" />
            <h3>Notification Preferences</h3>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>In-App Notifications</label>
              <p className="setting-desc">Show notifications in the bell panel</p>
            </div>
            <label className="toggle-switch">
              <input type="checkbox" checked={inAppNotifs} onChange={e => setInAppNotifs(e.target.checked)} />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Email Notifications</label>
              <p className="setting-desc">Send daily email summaries</p>
            </div>
            <label className="toggle-switch">
              <input type="checkbox" checked={emailNotifs} onChange={e => setEmailNotifs(e.target.checked)} />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>WhatsApp Alerts</label>
              <p className="setting-desc">Send critical alerts via WhatsApp</p>
            </div>
            <label className="toggle-switch">
              <input type="checkbox" checked={whatsappNotifs} onChange={e => setWhatsappNotifs(e.target.checked)} />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Digest Frequency</label>
              <p className="setting-desc">How often to receive performance digests</p>
            </div>
            <select value={digestFrequency} onChange={e => setDigestFrequency(e.target.value)} className="filter-select settings-select">
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="biweekly">Bi-Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
        </div>

        {/* Territory Hierarchy */}
        <div className="settings-section card">
          <div className="section-header">
            <GitBranch size={20} className="text-success" />
            <h3>Territory Hierarchy</h3>
          </div>

          <div className="territory-tree">
            {territories.map(region => (
              <div key={region.region} className="tree-region">
                <div className="tree-region-header">
                  <div className="tree-dot region-dot"></div>
                  <span className="tree-region-name">{region.region}</span>
                  <span className="tree-count">{region.territories.length} territories</span>
                </div>
                <div className="tree-children">
                  {region.territories.map(t => (
                    <div key={t} className="tree-territory">
                      <div className="tree-dot territory-dot"></div>
                      <span>{t}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Scheme Defaults */}
        <div className="settings-section card" style={{ gridColumn: '1 / -1' }}>
          <div className="section-header">
            <Gift size={20} style={{ color: '#06b6d4' }} />
            <h3>Scheme Defaults</h3>
          </div>

          <div className="scheme-defaults-row">
            <div className="setting-item">
              <div className="setting-info">
                <label>Default Eligibility</label>
                <p className="setting-desc">Default region eligibility for new schemes</p>
              </div>
              <select value={defaultEligibility} onChange={e => setDefaultEligibility(e.target.value)} className="filter-select settings-select">
                <option value="all-regions">All Regions</option>
                <option value="north-west">North-West Only</option>
                <option value="central">Central Only</option>
                <option value="south">South Only</option>
                <option value="east">East Only</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
