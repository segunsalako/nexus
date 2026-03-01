// ============================================================================
// NEXUS ANALYTICS & AI VIEWS
// Reports, Dashboards, AI Insights, Forecasting
// ============================================================================

import React, { useState } from 'react';

const formatCurrency = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n || 0);
const formatNumber = (n) => new Intl.NumberFormat('en-US').format(n || 0);
const formatPercent = (n) => `${(n || 0).toFixed(1)}%`;

const Icon = ({ name, size = 18 }) => {
  const icons = {
    barChart: <><line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/></>,
    pieChart: <><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></>,
    trendingUp: <><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></>,
    brain: <><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/></>,
    zap: <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>,
    target: <><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></>,
    dollarSign: <><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></>,
    activity: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>,
    alertTriangle: <><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></>,
    checkCircle: <><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></>,
    clock: <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>,
    plus: <><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></>,
    filter: <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>,
    calendar: <><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></>,
    star: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>,
    lightbulb: <><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></>,
    eye: <><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></>,
  };
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" 
         fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {icons[name] || <circle cx="12" cy="12" r="10"/>}
    </svg>
  );
};

// ============================================================================
// REPORTS VIEW
// ============================================================================

export const ReportsView = () => {
  const [selectedFolder, setSelectedFolder] = useState('all');

  const reportFolders = [
    { id: 'all', name: 'All Reports', count: 48 },
    { id: 'sales', name: 'Sales Reports', count: 12 },
    { id: 'pipeline', name: 'Pipeline Reports', count: 8 },
    { id: 'marketing', name: 'Marketing Reports', count: 10 },
    { id: 'service', name: 'Service Reports', count: 6 },
    { id: 'financial', name: 'Financial Reports', count: 8 },
    { id: 'custom', name: 'My Custom Reports', count: 4 },
  ];

  const reports = [
    { name: 'Sales Pipeline by Stage', folder: 'pipeline', type: 'Summary', lastRun: '2024-01-28', schedule: 'Daily' },
    { name: 'Won Opportunities by Rep', folder: 'sales', type: 'Matrix', lastRun: '2024-01-28', schedule: 'Weekly' },
    { name: 'Lead Conversion Funnel', folder: 'marketing', type: 'Funnel', lastRun: '2024-01-27', schedule: 'Daily' },
    { name: 'Open Cases by Priority', folder: 'service', type: 'Summary', lastRun: '2024-01-28', schedule: 'Hourly' },
    { name: 'Revenue by Product Line', folder: 'financial', type: 'Matrix', lastRun: '2024-01-27', schedule: 'Weekly' },
    { name: 'Activity by Sales Rep', folder: 'sales', type: 'Tabular', lastRun: '2024-01-28', schedule: 'Daily' },
    { name: 'Campaign ROI Analysis', folder: 'marketing', type: 'Summary', lastRun: '2024-01-26', schedule: 'Monthly' },
    { name: 'Forecast vs Actual', folder: 'pipeline', type: 'Matrix', lastRun: '2024-01-28', schedule: 'Weekly' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1><Icon name="barChart" /> Reports</h1>
          <p>Create and manage business intelligence reports</p>
        </div>
        <button className="btn btn-primary"><Icon name="plus" /> New Report</button>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: '250px 1fr' }}>
        {/* Folder Sidebar */}
        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: '16px 16px 8px', borderBottom: '1px solid var(--border)' }}>
            <h4 style={{ fontSize: 13, fontWeight: 600 }}>Report Folders</h4>
          </div>
          <div style={{ padding: 8 }}>
            {reportFolders.map(folder => (
              <div key={folder.id}
                onClick={() => setSelectedFolder(folder.id)}
                style={{
                  padding: '10px 12px',
                  borderRadius: 6,
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: selectedFolder === folder.id ? 'var(--primary-light)' : 'transparent',
                  color: selectedFolder === folder.id ? 'var(--primary)' : 'var(--text-primary)',
                }}>
                <span style={{ fontSize: 13 }}>{folder.name}</span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{folder.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Reports List */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">{reportFolders.find(f => f.id === selectedFolder)?.name}</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              <input type="text" className="form-control" placeholder="Search reports..." style={{ width: 200 }} />
              <select className="form-control" style={{ width: 120 }}>
                <option>All Types</option>
                <option>Summary</option>
                <option>Matrix</option>
                <option>Tabular</option>
              </select>
            </div>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Report Name</th>
                  <th>Type</th>
                  <th>Last Run</th>
                  <th>Schedule</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.filter(r => selectedFolder === 'all' || r.folder === selectedFolder).map((report, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500 }}>{report.name}</td>
                    <td><span className="badge gray">{report.type}</span></td>
                    <td>{report.lastRun}</td>
                    <td><span className="badge blue">{report.schedule}</span></td>
                    <td>
                      <button className="btn btn-sm btn-secondary" style={{ marginRight: 4 }}>Run</button>
                      <button className="btn btn-sm btn-secondary"><Icon name="download" size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// DASHBOARDS VIEW
// ============================================================================

export const DashboardsView = () => {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1><Icon name="pieChart" /> Dashboards</h1>
          <p>Interactive business dashboards and visualizations</p>
        </div>
        <button className="btn btn-primary"><Icon name="plus" /> New Dashboard</button>
      </div>

      {/* Dashboard Grid */}
      <div className="grid-3">
        {[
          { name: 'Sales Executive Dashboard', desc: 'Pipeline, revenue, and team performance', views: 1245, updated: '2 hours ago', starred: true },
          { name: 'Marketing Overview', desc: 'Campaign performance and lead generation', views: 856, updated: '4 hours ago', starred: true },
          { name: 'Service Operations', desc: 'Case metrics and SLA compliance', views: 624, updated: '1 hour ago', starred: false },
          { name: 'Financial Summary', desc: 'Revenue, expenses, and cash flow', views: 432, updated: '6 hours ago', starred: true },
          { name: 'Product Analytics', desc: 'Product usage and adoption metrics', views: 312, updated: '12 hours ago', starred: false },
          { name: 'Customer Success', desc: 'Health scores and renewal tracking', views: 287, updated: '1 day ago', starred: false },
        ].map((dash, i) => (
          <div key={i} className="card" style={{ cursor: 'pointer' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div>
                <h4 style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>{dash.name}</h4>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{dash.desc}</p>
              </div>
              {dash.starred && <Icon name="star" size={16} style={{ color: 'var(--warning)' }} />}
            </div>
            
            {/* Mini Chart Placeholder */}
            <div style={{ height: 80, background: 'var(--bg-page)', borderRadius: 8, marginBottom: 12, display: 'flex', alignItems: 'flex-end', padding: '0 8px', gap: 4 }}>
              {[40, 65, 45, 80, 55, 90, 70, 85].map((h, j) => (
                <div key={j} style={{ flex: 1, height: `${h}%`, background: 'var(--primary)', borderRadius: '4px 4px 0 0', opacity: 0.6 + (j * 0.05) }}></div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)' }}>
              <span><Icon name="eye" size={12} /> {dash.views} views</span>
              <span>Updated {dash.updated}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Dashboard Activity */}
      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-header">
          <h3 className="card-title">Dashboard Components</h3>
        </div>
        <div className="grid-4">
          {[
            { type: 'Metric', icon: 'target', count: 24, desc: 'KPI metrics' },
            { type: 'Chart', icon: 'barChart', count: 18, desc: 'Data visualizations' },
            { type: 'Table', icon: 'activity', count: 12, desc: 'Data tables' },
            { type: 'Gauge', icon: 'pieChart', count: 8, desc: 'Progress indicators' },
          ].map((comp, i) => (
            <div key={i} className="metric-card">
              <div className={`metric-icon ${['blue', 'green', 'purple', 'yellow'][i]}`}><Icon name={comp.icon} /></div>
              <div className="metric-content">
                <div className="metric-value">{comp.count}</div>
                <div className="metric-label">{comp.type} Components</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// AI INSIGHTS VIEW
// ============================================================================

export const AIInsightsView = () => {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1><Icon name="brain" /> AI Insights</h1>
          <p>Machine learning predictions and intelligent recommendations</p>
        </div>
      </div>

      {/* AI Score Summary */}
      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon purple"><Icon name="brain" /></div>
          <div className="metric-content">
            <div className="metric-value">847</div>
            <div className="metric-label">Insights Generated</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="checkCircle" /></div>
          <div className="metric-content">
            <div className="metric-value">92%</div>
            <div className="metric-label">Prediction Accuracy</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="zap" /></div>
          <div className="metric-content">
            <div className="metric-value">156</div>
            <div className="metric-label">Actions Taken</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="dollarSign" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(2450000)}</div>
            <div className="metric-label">Influenced Revenue</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* Deal Predictions */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Deal Win Predictions</h3>
            <span className="badge purple">AI Powered</span>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Opportunity</th>
                <th>Amount</th>
                <th>Win Probability</th>
                <th>Confidence</th>
              </tr>
            </thead>
            <tbody>
              {[
                { name: 'Acme Enterprise Deal', amt: 250000, prob: 87, conf: 'High' },
                { name: 'TechStart Expansion', amt: 85000, prob: 72, conf: 'Medium' },
                { name: 'Global Systems Renewal', amt: 180000, prob: 94, conf: 'High' },
                { name: 'DataFlow New Business', amt: 65000, prob: 45, conf: 'Medium' },
                { name: 'CloudTech Platform', amt: 320000, prob: 58, conf: 'Low' },
              ].map((deal, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 500 }}>{deal.name}</td>
                  <td>{formatCurrency(deal.amt)}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="progress-bar" style={{ flex: 1, width: 60 }}>
                        <div className={`progress-fill ${deal.prob >= 70 ? 'green' : deal.prob >= 50 ? 'yellow' : 'blue'}`} style={{ width: `${deal.prob}%` }}></div>
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 600 }}>{deal.prob}%</span>
                    </div>
                  </td>
                  <td><span className={`badge ${deal.conf === 'High' ? 'green' : deal.conf === 'Medium' ? 'yellow' : 'gray'}`}>{deal.conf}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Lead Scores */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Lead Scoring</h3>
            <span className="badge purple">AI Powered</span>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Lead</th>
                <th>Company</th>
                <th>AI Score</th>
                <th>Recommendation</th>
              </tr>
            </thead>
            <tbody>
              {[
                { name: 'John Smith', company: 'MegaCorp', score: 94, rec: 'Hot - Contact Now' },
                { name: 'Sarah Johnson', company: 'StartupXYZ', score: 82, rec: 'Warm - Schedule Demo' },
                { name: 'Mike Davis', company: 'Enterprise Co', score: 76, rec: 'Warm - Send Content' },
                { name: 'Emily Brown', company: 'TechFirm', score: 65, rec: 'Nurture - Add to Campaign' },
                { name: 'David Lee', company: 'SmallBiz Inc', score: 42, rec: 'Low Priority' },
              ].map((lead, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 500 }}>{lead.name}</td>
                  <td>{lead.company}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ 
                        width: 32, height: 32, borderRadius: '50%', 
                        background: lead.score >= 80 ? 'var(--success-light)' : lead.score >= 60 ? 'var(--warning-light)' : 'var(--bg-hover)',
                        color: lead.score >= 80 ? 'var(--success)' : lead.score >= 60 ? 'var(--warning)' : 'var(--text-secondary)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12
                      }}>{lead.score}</div>
                    </div>
                  </td>
                  <td style={{ fontSize: 12 }}>{lead.rec}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI Recommendations */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Intelligent Recommendations</h3>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { type: 'Opportunity', icon: 'dollarSign', color: 'green', title: 'High-value deal at risk', desc: 'Acme Corp Enterprise deal has gone 14 days without activity. Recommend immediate follow-up call.', impact: '+$250K', action: 'Schedule Call' },
            { type: 'Lead', icon: 'target', color: 'blue', title: 'Engagement spike detected', desc: 'John Smith from MegaCorp visited pricing page 5 times today. AI score increased to 94.', impact: 'High Intent', action: 'View Lead' },
            { type: 'Churn Risk', icon: 'alertTriangle', color: 'red', title: 'Customer health declining', desc: 'TechStart Inc usage dropped 40% this month. Consider proactive outreach.', impact: '-$85K ARR', action: 'Create Case' },
            { type: 'Cross-Sell', icon: 'zap', color: 'purple', title: 'Expansion opportunity', desc: 'DataFlow Ltd matches profile of customers who purchased add-on module. 78% likelihood.', impact: '+$45K', action: 'Create Opp' },
          ].map((rec, i) => (
            <div key={i} style={{ display: 'flex', gap: 16, padding: 16, background: 'var(--bg-page)', borderRadius: 8, alignItems: 'flex-start' }}>
              <div className={`metric-icon ${rec.color}`} style={{ flexShrink: 0 }}><Icon name={rec.icon} /></div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span className={`badge ${rec.color}`}>{rec.type}</span>
                  <h4 style={{ fontSize: 14, fontWeight: 600 }}>{rec.title}</h4>
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>{rec.desc}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: rec.color === 'red' ? 'var(--danger)' : 'var(--success)' }}>Impact: {rec.impact}</span>
                </div>
              </div>
              <button className="btn btn-primary btn-sm">{rec.action}</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// FORECASTING VIEW
// ============================================================================

export const ForecastingView = () => {
  const [forecastPeriod, setForecastPeriod] = useState('Q1');

  return (
    <div>
      <div className="page-header">
        <div>
          <h1><Icon name="trendingUp" /> Forecasting</h1>
          <p>Revenue forecasting and quota management</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <select className="form-control" style={{ width: 120 }} value={forecastPeriod} onChange={e => setForecastPeriod(e.target.value)}>
            <option value="Q1">Q1 2024</option>
            <option value="Q2">Q2 2024</option>
            <option value="Q3">Q3 2024</option>
            <option value="Q4">Q4 2024</option>
          </select>
          <button className="btn btn-primary">Submit Forecast</button>
        </div>
      </div>

      {/* Forecast Summary */}
      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="target" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(5000000)}</div>
            <div className="metric-label">Quota</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="checkCircle" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(2150000)}</div>
            <div className="metric-label">Closed Won</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="activity" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(3250000)}</div>
            <div className="metric-label">Commit</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon purple"><Icon name="trendingUp" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(4100000)}</div>
            <div className="metric-label">Best Case</div>
          </div>
        </div>
      </div>

      {/* Quota Attainment Bar */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Quota Attainment</h3>
          <span style={{ fontSize: 24, fontWeight: 700, color: 'var(--primary)' }}>65%</span>
        </div>
        <div style={{ position: 'relative', height: 40, background: 'var(--bg-hover)', borderRadius: 8, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: '43%', background: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 600, fontSize: 12 }}>
            Closed Won: 43%
          </div>
          <div style={{ position: 'absolute', left: '43%', top: 0, height: '100%', width: '22%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 600, fontSize: 12 }}>
            Commit: 22%
          </div>
          <div style={{ position: 'absolute', left: '65%', top: 0, height: '100%', width: '17%', background: 'var(--warning)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 600, fontSize: 12 }}>
            Best Case: 17%
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: 12, color: 'var(--text-secondary)' }}>
          <span>$0</span>
          <span>$2.5M</span>
          <span>$5M (Quota)</span>
        </div>
      </div>

      {/* Forecast by Rep */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Forecast by Sales Rep</h3>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Sales Rep</th>
                <th>Quota</th>
                <th>Closed</th>
                <th>Commit</th>
                <th>Best Case</th>
                <th>Pipeline</th>
                <th>Attainment</th>
              </tr>
            </thead>
            <tbody>
              {[
                { rep: 'Sarah Johnson', quota: 1250000, closed: 580000, commit: 820000, best: 1050000, pipeline: 1850000 },
                { rep: 'Mike Williams', quota: 1000000, closed: 420000, commit: 650000, best: 780000, pipeline: 1420000 },
                { rep: 'Emily Davis', quota: 1000000, closed: 510000, commit: 720000, best: 920000, pipeline: 1680000 },
                { rep: 'John Smith', quota: 875000, closed: 380000, commit: 520000, best: 680000, pipeline: 1250000 },
                { rep: 'Lisa Chen', quota: 875000, closed: 260000, commit: 540000, best: 670000, pipeline: 980000 },
              ].map((rep, i) => {
                const attainment = Math.round((rep.closed / rep.quota) * 100);
                return (
                  <tr key={i}>
                    <td style={{ fontWeight: 500 }}>{rep.rep}</td>
                    <td>{formatCurrency(rep.quota)}</td>
                    <td style={{ color: 'var(--success)' }}>{formatCurrency(rep.closed)}</td>
                    <td>{formatCurrency(rep.commit)}</td>
                    <td>{formatCurrency(rep.best)}</td>
                    <td>{formatCurrency(rep.pipeline)}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress-bar" style={{ flex: 1, width: 60 }}>
                          <div className={`progress-fill ${attainment >= 80 ? 'green' : attainment >= 50 ? 'yellow' : 'blue'}`} style={{ width: `${Math.min(attainment, 100)}%` }}></div>
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 600 }}>{attainment}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// EXPORT
// ============================================================================

export default {
  ReportsView,
  DashboardsView,
  AIInsightsView,
  ForecastingView,
};
