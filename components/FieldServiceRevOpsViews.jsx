// ============================================================================
// NEXUS FIELD SERVICE & REVOPS VIEWS
// Field Service Management, Revenue Operations, Forecasting
// ============================================================================

import React, { useState } from 'react';

// ============================================================================
// FIELD SERVICE VIEW
// ============================================================================

export const FieldServiceView = ({ formatCurrency, formatNumber, formatDate, Icon, getBadgeClass, getAvatarColor, getInitials }) => {
  const [activeTab, setActiveTab] = useState('workorders');

  const workOrders = [
    { id: 'WO-2024-089', type: 'Installation', customer: 'Acme Corporation', address: '123 Main St, Chicago IL', priority: 'High', status: 'In Progress', technician: 'John Smith', scheduled: '2024-01-28 09:00', duration: '2h' },
    { id: 'WO-2024-090', type: 'Repair', customer: 'TechStart Inc', address: '456 Oak Ave, Boston MA', priority: 'Critical', status: 'Dispatched', technician: 'Sarah Davis', scheduled: '2024-01-28 10:30', duration: '1.5h' },
    { id: 'WO-2024-091', type: 'Maintenance', customer: 'DataFlow Ltd', address: '789 Pine Rd, Denver CO', priority: 'Medium', status: 'Scheduled', technician: 'Mike Wilson', scheduled: '2024-01-28 14:00', duration: '1h' },
    { id: 'WO-2024-092', type: 'Installation', customer: 'CloudTech', address: '321 Elm St, Seattle WA', priority: 'Low', status: 'Completed', technician: 'Lisa Chen', scheduled: '2024-01-28 08:00', duration: '3h' },
    { id: 'WO-2024-093', type: 'Emergency', customer: 'InnovateCo', address: '654 Maple Dr, Austin TX', priority: 'Critical', status: 'New', technician: 'Unassigned', scheduled: '2024-01-28 16:00', duration: 'TBD' },
  ];

  const technicians = [
    { name: 'John Smith', status: 'On Job', location: 'Chicago IL', skills: ['Installation', 'Repair'], rating: 4.9, jobs: 145 },
    { name: 'Sarah Davis', status: 'En Route', location: 'Boston MA', skills: ['Repair', 'Emergency'], rating: 4.8, jobs: 128 },
    { name: 'Mike Wilson', status: 'Available', location: 'Denver CO', skills: ['Maintenance', 'Installation'], rating: 4.7, jobs: 112 },
    { name: 'Lisa Chen', status: 'Available', location: 'Seattle WA', skills: ['Installation', 'Maintenance'], rating: 4.9, jobs: 156 },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1><Icon name="tool" /> Field Service Management</h1>
          <p>Manage work orders, technicians, and field operations</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary"><Icon name="calendar" /> Schedule</button>
          <button className="btn btn-primary"><Icon name="plus" /> New Work Order</button>
        </div>
      </div>

      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="clipboard" /></div>
          <div className="metric-content">
            <div className="metric-value">47</div>
            <div className="metric-label">Open Work Orders</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="users" /></div>
          <div className="metric-content">
            <div className="metric-value">24</div>
            <div className="metric-label">Technicians Available</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="clock" /></div>
          <div className="metric-content">
            <div className="metric-value">4.2h</div>
            <div className="metric-label">Avg Response Time</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon purple"><Icon name="star" /></div>
          <div className="metric-content">
            <div className="metric-value">4.8</div>
            <div className="metric-label">Customer Rating</div>
          </div>
        </div>
      </div>

      <div className="tabs">
        <div className={`tab ${activeTab === 'workorders' ? 'active' : ''}`} onClick={() => setActiveTab('workorders')}>Work Orders</div>
        <div className={`tab ${activeTab === 'technicians' ? 'active' : ''}`} onClick={() => setActiveTab('technicians')}>Technicians</div>
        <div className={`tab ${activeTab === 'schedule' ? 'active' : ''}`} onClick={() => setActiveTab('schedule')}>Schedule</div>
        <div className={`tab ${activeTab === 'inventory' ? 'active' : ''}`} onClick={() => setActiveTab('inventory')}>Parts Inventory</div>
      </div>

      {activeTab === 'workorders' && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Work Orders</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              <select className="form-control" style={{ width: 130 }}>
                <option>All Status</option>
                <option>New</option>
                <option>Scheduled</option>
                <option>Dispatched</option>
                <option>In Progress</option>
                <option>Completed</option>
              </select>
              <select className="form-control" style={{ width: 130 }}>
                <option>All Priority</option>
                <option>Critical</option>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Work Order</th>
                  <th>Type</th>
                  <th>Customer</th>
                  <th>Address</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Technician</th>
                  <th>Scheduled</th>
                </tr>
              </thead>
              <tbody>
                {workOrders.map((wo, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500, fontFamily: 'monospace' }}>{wo.id}</td>
                    <td><span className="badge gray">{wo.type}</span></td>
                    <td>{wo.customer}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{wo.address}</td>
                    <td>
                      <span className={`badge ${
                        wo.priority === 'Critical' ? 'red' :
                        wo.priority === 'High' ? 'yellow' :
                        wo.priority === 'Medium' ? 'blue' : 'gray'
                      }`}>{wo.priority}</span>
                    </td>
                    <td>
                      <span className={`badge ${
                        wo.status === 'Completed' ? 'green' :
                        wo.status === 'In Progress' ? 'purple' :
                        wo.status === 'Dispatched' ? 'blue' :
                        wo.status === 'Scheduled' ? 'yellow' : 'gray'
                      }`}>{wo.status}</span>
                    </td>
                    <td>
                      {wo.technician !== 'Unassigned' ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className="avatar avatar-sm" style={{ background: getAvatarColor(wo.technician), width: 24, height: 24, fontSize: 10 }}>
                            {getInitials(wo.technician)}
                          </div>
                          <span style={{ fontSize: 12 }}>{wo.technician}</span>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--danger)', fontSize: 12 }}>Unassigned</span>
                      )}
                    </td>
                    <td style={{ fontSize: 12 }}>{wo.scheduled}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'technicians' && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Field Technicians</h3>
          </div>
          <div className="grid-2">
            {technicians.map((tech, i) => (
              <div key={i} style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <div className="avatar" style={{ background: getAvatarColor(tech.name) }}>{getInitials(tech.name)}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{tech.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{tech.location}</div>
                  </div>
                  <span className={`badge ${
                    tech.status === 'Available' ? 'green' :
                    tech.status === 'On Job' ? 'blue' : 'yellow'
                  }`}>{tech.status}</span>
                </div>
                <div style={{ display: 'flex', gap: 4, marginBottom: 12 }}>
                  {tech.skills.map((skill, j) => (
                    <span key={j} className="badge gray" style={{ fontSize: 10 }}>{skill}</span>
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-secondary)' }}>
                  <span><Icon name="star" size={12} style={{ color: 'var(--warning)' }} /> {tech.rating}</span>
                  <span>{tech.jobs} jobs completed</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {(activeTab === 'schedule' || activeTab === 'inventory') && (
        <div className="card">
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
            <Icon name={activeTab === 'schedule' ? 'calendar' : 'package'} size={48} />
            <h3 style={{ marginTop: 16, color: 'var(--text-primary)' }}>
              {activeTab === 'schedule' ? 'Schedule Board' : 'Parts Inventory'}
            </h3>
            <p>Full {activeTab} view coming soon</p>
          </div>
        </div>
      )}
    </>
  );
};

// ============================================================================
// REVOPS (REVENUE OPERATIONS) VIEW
// ============================================================================

export const RevOpsView = ({ formatCurrency, formatNumber, formatPercent, Icon, getBadgeClass }) => {
  const [forecastPeriod, setForecastPeriod] = useState('Q1');

  const pipelineWaterfall = [
    { label: 'Starting Pipeline', value: 4250000 },
    { label: 'New Deals', value: 850000, change: '+' },
    { label: 'Stage Movement', value: 320000, change: '+' },
    { label: 'Closed Won', value: -1850000, change: '-' },
    { label: 'Closed Lost', value: -450000, change: '-' },
    { label: 'Ending Pipeline', value: 3120000 },
  ];

  const attributionData = [
    { source: 'Organic Search', firstTouch: 32, lastTouch: 18, linear: 25, revenue: 850000 },
    { source: 'Paid Search', firstTouch: 28, lastTouch: 22, linear: 25, revenue: 720000 },
    { source: 'Referral', firstTouch: 15, lastTouch: 35, linear: 24, revenue: 650000 },
    { source: 'Events', firstTouch: 18, lastTouch: 15, linear: 16, revenue: 450000 },
    { source: 'Social', firstTouch: 7, lastTouch: 10, linear: 10, revenue: 280000 },
  ];

  const funnelMetrics = [
    { stage: 'Leads', count: 2450, convRate: 100 },
    { stage: 'MQLs', count: 856, convRate: 35 },
    { stage: 'SQLs', count: 428, convRate: 50 },
    { stage: 'Opportunities', count: 214, convRate: 50 },
    { stage: 'Closed Won', count: 75, convRate: 35 },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1><Icon name="trendingUp" /> Revenue Operations</h1>
          <p>Pipeline analytics, attribution, and forecasting</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <select className="form-control" style={{ width: 120 }} value={forecastPeriod} onChange={e => setForecastPeriod(e.target.value)}>
            <option value="Q1">Q1 2024</option>
            <option value="Q2">Q2 2024</option>
            <option value="Q3">Q3 2024</option>
            <option value="Q4">Q4 2024</option>
          </select>
          <button className="btn btn-primary"><Icon name="download" /> Export</button>
        </div>
      </div>

      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="target" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(5000000)}</div>
            <div className="metric-label">Q1 Target</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="check" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(1850000)}</div>
            <div className="metric-label">Closed Won</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon purple"><Icon name="activity" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(3250000)}</div>
            <div className="metric-label">Commit Forecast</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="brain" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(3450000)}</div>
            <div className="metric-label">AI Prediction</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* Pipeline Waterfall */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Pipeline Waterfall Analysis</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {pipelineWaterfall.map((item, i) => (
              <div key={i} style={{ 
                display: 'flex', 
                alignItems: 'center', 
                padding: '12px 16px', 
                background: i === 0 || i === pipelineWaterfall.length - 1 ? 'var(--bg-hover)' : 'transparent',
                borderRadius: 6,
                borderLeft: item.change === '+' ? '3px solid var(--success)' : item.change === '-' ? '3px solid var(--danger)' : '3px solid var(--primary)'
              }}>
                <span style={{ flex: 1, fontWeight: i === 0 || i === pipelineWaterfall.length - 1 ? 600 : 400 }}>{item.label}</span>
                <span style={{ 
                  fontWeight: 600, 
                  fontFamily: 'monospace',
                  color: item.change === '+' ? 'var(--success)' : item.change === '-' ? 'var(--danger)' : 'inherit'
                }}>
                  {item.change && item.change}{formatCurrency(Math.abs(item.value))}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Sales Funnel */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Sales Funnel</h3>
          </div>
          {funnelMetrics.map((stage, i) => (
            <div key={i} style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontWeight: 500 }}>{stage.stage}</span>
                <span>
                  <span style={{ fontWeight: 600 }}>{formatNumber(stage.count)}</span>
                  {i > 0 && <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 8 }}>({stage.convRate}% conv)</span>}
                </span>
              </div>
              <div className="progress-bar" style={{ height: 24, borderRadius: 4 }}>
                <div 
                  className="progress-fill" 
                  style={{ 
                    width: `${(stage.count / funnelMetrics[0].count) * 100}%`,
                    background: `linear-gradient(90deg, var(--primary) 0%, var(--purple) 100%)`,
                    borderRadius: 4,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: 11,
                    fontWeight: 600
                  }}
                >
                  {Math.round((stage.count / funnelMetrics[0].count) * 100)}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Attribution */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Multi-Touch Attribution</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            <select className="form-control" style={{ width: 150 }}>
              <option>All Models</option>
              <option>First Touch</option>
              <option>Last Touch</option>
              <option>Linear</option>
              <option>Time Decay</option>
            </select>
          </div>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Channel</th>
                <th style={{ textAlign: 'right' }}>First Touch %</th>
                <th style={{ textAlign: 'right' }}>Last Touch %</th>
                <th style={{ textAlign: 'right' }}>Linear %</th>
                <th style={{ textAlign: 'right' }}>Attributed Revenue</th>
              </tr>
            </thead>
            <tbody>
              {attributionData.map((row, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 500 }}>{row.source}</td>
                  <td style={{ textAlign: 'right' }}>{row.firstTouch}%</td>
                  <td style={{ textAlign: 'right' }}>{row.lastTouch}%</td>
                  <td style={{ textAlign: 'right' }}>{row.linear}%</td>
                  <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>{formatCurrency(row.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

// ============================================================================
// FORECASTING VIEW
// ============================================================================

export const ForecastingView = ({ formatCurrency, formatNumber, formatPercent, Icon, getBadgeClass }) => {
  const repForecasts = [
    { rep: 'Sarah Johnson', quota: 1250000, closed: 580000, commit: 820000, bestCase: 1050000, attainment: 46 },
    { rep: 'Mike Williams', quota: 1000000, closed: 420000, commit: 650000, bestCase: 780000, attainment: 42 },
    { rep: 'Emily Davis', quota: 1000000, closed: 510000, commit: 720000, bestCase: 920000, attainment: 51 },
    { rep: 'John Smith', quota: 875000, closed: 380000, commit: 520000, bestCase: 680000, attainment: 43 },
    { rep: 'Lisa Chen', quota: 875000, closed: 260000, commit: 540000, bestCase: 670000, attainment: 30 },
  ];

  const teamTotals = {
    quota: 5000000,
    closed: 2150000,
    commit: 3250000,
    bestCase: 4100000,
    aiPrediction: 3450000,
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1><Icon name="activity" /> Forecasting</h1>
          <p>Revenue forecasting and quota attainment</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <select className="form-control" style={{ width: 120 }}>
            <option>Q1 2024</option>
            <option>Q2 2024</option>
            <option>FY 2024</option>
          </select>
          <button className="btn btn-primary">Submit Forecast</button>
        </div>
      </div>

      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="target" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(teamTotals.quota)}</div>
            <div className="metric-label">Team Quota</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="check" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(teamTotals.closed)}</div>
            <div className="metric-label">Closed Won</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="activity" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(teamTotals.commit)}</div>
            <div className="metric-label">Commit Forecast</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon purple"><Icon name="trendingUp" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(teamTotals.bestCase)}</div>
            <div className="metric-label">Best Case</div>
          </div>
        </div>
      </div>

      {/* Quota Attainment Bar */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Team Quota Attainment</h3>
          <span style={{ fontSize: 24, fontWeight: 700, color: 'var(--primary)' }}>
            {Math.round((teamTotals.closed / teamTotals.quota) * 100)}%
          </span>
        </div>
        <div style={{ position: 'relative', height: 48, background: 'var(--bg-hover)', borderRadius: 8, overflow: 'hidden' }}>
          <div style={{ 
            position: 'absolute', left: 0, top: 0, height: '100%', 
            width: `${(teamTotals.closed / teamTotals.quota) * 100}%`, 
            background: 'var(--success)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: 600, fontSize: 13
          }}>
            Closed: {Math.round((teamTotals.closed / teamTotals.quota) * 100)}%
          </div>
          <div style={{ 
            position: 'absolute', left: `${(teamTotals.closed / teamTotals.quota) * 100}%`, top: 0, height: '100%', 
            width: `${((teamTotals.commit - teamTotals.closed) / teamTotals.quota) * 100}%`, 
            background: 'var(--primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: 600, fontSize: 13
          }}>
            Commit
          </div>
          <div style={{ 
            position: 'absolute', left: `${(teamTotals.commit / teamTotals.quota) * 100}%`, top: 0, height: '100%', 
            width: `${((teamTotals.bestCase - teamTotals.commit) / teamTotals.quota) * 100}%`, 
            background: 'var(--warning)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: 600, fontSize: 13
          }}>
            Best Case
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: 12, color: 'var(--text-secondary)' }}>
          <span>$0</span>
          <span>{formatCurrency(teamTotals.quota / 2)}</span>
          <span>{formatCurrency(teamTotals.quota)} (Quota)</span>
        </div>
      </div>

      {/* Rep Forecasts */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Forecast by Rep</h3>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Sales Rep</th>
                <th style={{ textAlign: 'right' }}>Quota</th>
                <th style={{ textAlign: 'right' }}>Closed</th>
                <th style={{ textAlign: 'right' }}>Commit</th>
                <th style={{ textAlign: 'right' }}>Best Case</th>
                <th>Attainment</th>
              </tr>
            </thead>
            <tbody>
              {repForecasts.map((rep, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 500 }}>{rep.rep}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(rep.quota)}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'monospace', color: 'var(--success)' }}>{formatCurrency(rep.closed)}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(rep.commit)}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(rep.bestCase)}</td>
                  <td style={{ width: 150 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="progress-bar" style={{ flex: 1 }}>
                        <div className={`progress-fill ${rep.attainment >= 50 ? 'green' : rep.attainment >= 30 ? 'yellow' : 'blue'}`} 
                             style={{ width: `${Math.min(rep.attainment, 100)}%` }}></div>
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 600 }}>{rep.attainment}%</span>
                    </div>
                  </td>
                </tr>
              ))}
              <tr style={{ background: 'var(--bg-hover)', fontWeight: 600 }}>
                <td>Team Total</td>
                <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(teamTotals.quota)}</td>
                <td style={{ textAlign: 'right', fontFamily: 'monospace', color: 'var(--success)' }}>{formatCurrency(teamTotals.closed)}</td>
                <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(teamTotals.commit)}</td>
                <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(teamTotals.bestCase)}</td>
                <td>
                  <span style={{ fontWeight: 700, color: 'var(--primary)' }}>
                    {Math.round((teamTotals.closed / teamTotals.quota) * 100)}%
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

// ============================================================================
// TERRITORIES VIEW
// ============================================================================

export const TerritoriesView = ({ formatCurrency, formatNumber, Icon, getBadgeClass }) => {
  const territories = [
    { name: 'North America - Enterprise', manager: 'Sarah Johnson', reps: 8, accounts: 145, pipeline: 2850000, quota: 3500000 },
    { name: 'North America - Mid-Market', manager: 'Mike Williams', reps: 12, accounts: 320, pipeline: 1850000, quota: 2500000 },
    { name: 'EMEA', manager: 'Emily Davis', reps: 6, accounts: 95, pipeline: 1250000, quota: 1500000 },
    { name: 'APAC', manager: 'Lisa Chen', reps: 4, accounts: 68, pipeline: 850000, quota: 1000000 },
    { name: 'LATAM', manager: 'John Smith', reps: 3, accounts: 42, pipeline: 450000, quota: 500000 },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1><Icon name="globe" /> Territories</h1>
          <p>Sales territory management and coverage</p>
        </div>
        <button className="btn btn-primary"><Icon name="plus" /> New Territory</button>
      </div>

      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="globe" /></div>
          <div className="metric-content">
            <div className="metric-value">5</div>
            <div className="metric-label">Territories</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="users" /></div>
          <div className="metric-content">
            <div className="metric-value">33</div>
            <div className="metric-label">Sales Reps</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon purple"><Icon name="building" /></div>
          <div className="metric-content">
            <div className="metric-value">670</div>
            <div className="metric-label">Assigned Accounts</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="dollarSign" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(7250000)}</div>
            <div className="metric-label">Total Pipeline</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Territory Overview</h3>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Territory</th>
                <th>Manager</th>
                <th style={{ textAlign: 'right' }}>Reps</th>
                <th style={{ textAlign: 'right' }}>Accounts</th>
                <th style={{ textAlign: 'right' }}>Pipeline</th>
                <th style={{ textAlign: 'right' }}>Quota</th>
                <th>Coverage</th>
              </tr>
            </thead>
            <tbody>
              {territories.map((terr, i) => {
                const coverage = Math.round((terr.pipeline / terr.quota) * 100);
                return (
                  <tr key={i}>
                    <td style={{ fontWeight: 500 }}>{terr.name}</td>
                    <td>{terr.manager}</td>
                    <td style={{ textAlign: 'right' }}>{terr.reps}</td>
                    <td style={{ textAlign: 'right' }}>{terr.accounts}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(terr.pipeline)}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(terr.quota)}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress-bar" style={{ flex: 1, width: 80 }}>
                          <div className={`progress-fill ${coverage >= 80 ? 'green' : coverage >= 50 ? 'yellow' : 'blue'}`} 
                               style={{ width: `${Math.min(coverage, 100)}%` }}></div>
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 600 }}>{coverage}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default {
  FieldServiceView,
  RevOpsView,
  ForecastingView,
  TerritoriesView,
};
