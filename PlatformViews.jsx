// ============================================================================
// NEXUS PLATFORM VIEWS
// Integrations, Workflows, Settings, Administration
// ============================================================================

import React, { useState } from 'react';

const Icon = ({ name, size = 18 }) => {
  const icons = {
    share2: <><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></>,
    workflow: <><rect width="8" height="8" x="3" y="3" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect width="8" height="8" x="13" y="13" rx="2"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></>,
    plug: <><path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/></>,
    check: <polyline points="20 6 9 17 4 12"/>,
    x: <><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></>,
    plus: <><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></>,
    refresh: <><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></>,
    zap: <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>,
    play: <polygon points="5 3 19 12 5 21 5 3"/>,
    pause: <><rect width="4" height="16" x="6" y="4"/><rect width="4" height="16" x="14" y="4"/></>,
    clock: <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></>,
    shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/></>,
    database: <><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></>,
    mail: <><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></>,
    bell: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></>,
    key: <><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></>,
    globe: <><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></>,
    dollarSign: <><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></>,
    slack: <><rect x="13" y="2" width="3" height="8" rx="1.5"/><path d="M19 8.5V10h1.5A1.5 1.5 0 1 0 19 8.5"/><rect x="8" y="14" width="3" height="8" rx="1.5"/><path d="M5 15.5V14H3.5A1.5 1.5 0 1 0 5 15.5"/><rect x="14" y="13" width="8" height="3" rx="1.5"/><path d="M15.5 19H14v1.5a1.5 1.5 0 1 0 1.5-1.5"/><rect x="2" y="8" width="8" height="3" rx="1.5"/><path d="M8.5 5H10V3.5A1.5 1.5 0 1 0 8.5 5"/></>,
    cloud: <><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></>,
  };
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" 
         fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {icons[name] || <circle cx="12" cy="12" r="10"/>}
    </svg>
  );
};

// ============================================================================
// INTEGRATIONS VIEW
// ============================================================================

export const IntegrationsView = () => {
  const [activeTab, setActiveTab] = useState('installed');

  const installedApps = [
    { name: 'Salesforce', icon: 'cloud', status: 'Connected', lastSync: '5 mins ago', records: 12450 },
    { name: 'Slack', icon: 'slack', status: 'Connected', lastSync: '2 mins ago', records: null },
    { name: 'QuickBooks', icon: 'dollarSign', status: 'Connected', lastSync: '1 hour ago', records: 3420 },
    { name: 'Stripe', icon: 'dollarSign', status: 'Connected', lastSync: '10 mins ago', records: 8750 },
    { name: 'HubSpot', icon: 'cloud', status: 'Error', lastSync: '2 days ago', records: 5200 },
    { name: 'Mailchimp', icon: 'mail', status: 'Connected', lastSync: '30 mins ago', records: 28500 },
  ];

  const availableApps = [
    { name: 'Google Workspace', icon: 'mail', category: 'Productivity', installs: '10K+' },
    { name: 'Microsoft 365', icon: 'cloud', category: 'Productivity', installs: '8K+' },
    { name: 'Zoom', icon: 'cloud', category: 'Communication', installs: '5K+' },
    { name: 'Zendesk', icon: 'cloud', category: 'Service', installs: '3K+' },
    { name: 'Marketo', icon: 'zap', category: 'Marketing', installs: '2K+' },
    { name: 'NetSuite', icon: 'database', category: 'ERP', installs: '1K+' },
    { name: 'Twilio', icon: 'cloud', category: 'Communication', installs: '4K+' },
    { name: 'DocuSign', icon: 'cloud', category: 'Productivity', installs: '6K+' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1><Icon name="share2" /> Integrations</h1>
          <p>Connect your favorite apps and services</p>
        </div>
        <button className="btn btn-primary"><Icon name="plus" /> Add Integration</button>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <div className={`tab ${activeTab === 'installed' ? 'active' : ''}`} onClick={() => setActiveTab('installed')}>Installed ({installedApps.length})</div>
        <div className={`tab ${activeTab === 'available' ? 'active' : ''}`} onClick={() => setActiveTab('available')}>Available Apps</div>
        <div className={`tab ${activeTab === 'api' ? 'active' : ''}`} onClick={() => setActiveTab('api')}>API & Webhooks</div>
      </div>

      {activeTab === 'installed' && (
        <div className="card">
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Application</th>
                  <th>Status</th>
                  <th>Last Sync</th>
                  <th>Records Synced</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {installedApps.map((app, i) => (
                  <tr key={i}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--bg-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Icon name={app.icon} size={18} />
                        </div>
                        <span style={{ fontWeight: 500 }}>{app.name}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${app.status === 'Connected' ? 'green' : 'red'}`}>
                        <Icon name={app.status === 'Connected' ? 'check' : 'x'} size={12} /> {app.status}
                      </span>
                    </td>
                    <td>{app.lastSync}</td>
                    <td>{app.records ? app.records.toLocaleString() : '-'}</td>
                    <td>
                      <button className="btn btn-sm btn-secondary" style={{ marginRight: 4 }}><Icon name="refresh" size={14} /></button>
                      <button className="btn btn-sm btn-secondary"><Icon name="settings" size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'available' && (
        <div className="grid-4">
          {availableApps.map((app, i) => (
            <div key={i} className="card" style={{ cursor: 'pointer' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--bg-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={app.icon} size={24} />
                </div>
                <div>
                  <h4 style={{ fontSize: 14, fontWeight: 600 }}>{app.name}</h4>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{app.category}</p>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{app.installs} installs</span>
                <button className="btn btn-sm btn-primary">Install</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'api' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">API Keys</h3>
              <button className="btn btn-sm btn-primary"><Icon name="plus" size={14} /> New Key</button>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Key</th>
                  <th>Created</th>
                  <th>Last Used</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: 'Production API', key: 'sk_live_...x4Kj', created: '2023-06-15', lastUsed: '2 mins ago' },
                  { name: 'Development API', key: 'sk_test_...m9Rp', created: '2023-08-22', lastUsed: '1 hour ago' },
                  { name: 'Mobile App', key: 'sk_live_...q2Wn', created: '2024-01-05', lastUsed: '5 mins ago' },
                ].map((api, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500 }}>{api.name}</td>
                    <td><code style={{ background: 'var(--bg-hover)', padding: '2px 6px', borderRadius: 4 }}>{api.key}</code></td>
                    <td>{api.created}</td>
                    <td>{api.lastUsed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Webhooks</h3>
              <button className="btn btn-sm btn-primary"><Icon name="plus" size={14} /> New Webhook</button>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Endpoint</th>
                  <th>Events</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { endpoint: 'https://api.example.com/hooks/nexus', events: 'opportunity.*', status: 'Active' },
                  { endpoint: 'https://webhook.site/abc123', events: 'lead.created', status: 'Active' },
                  { endpoint: 'https://app.internal.com/crm', events: 'account.*', status: 'Paused' },
                ].map((hook, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500, fontSize: 12 }}>{hook.endpoint}</td>
                    <td><code style={{ fontSize: 11 }}>{hook.events}</code></td>
                    <td><span className={`badge ${hook.status === 'Active' ? 'green' : 'yellow'}`}>{hook.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// WORKFLOWS VIEW
// ============================================================================

export const WorkflowsView = () => {
  const [activeTab, setActiveTab] = useState('active');

  const workflows = [
    { name: 'Lead Assignment Rules', type: 'Assignment', object: 'Lead', status: 'Active', runs: 1245, lastRun: '2 mins ago' },
    { name: 'Opportunity Stage Updates', type: 'Field Update', object: 'Opportunity', status: 'Active', runs: 856, lastRun: '5 mins ago' },
    { name: 'New Customer Welcome Email', type: 'Email Alert', object: 'Account', status: 'Active', runs: 324, lastRun: '1 hour ago' },
    { name: 'High Value Deal Approval', type: 'Approval Process', object: 'Opportunity', status: 'Active', runs: 47, lastRun: '4 hours ago' },
    { name: 'Case Escalation', type: 'Escalation', object: 'Case', status: 'Active', runs: 128, lastRun: '30 mins ago' },
    { name: 'Contract Renewal Reminder', type: 'Scheduled', object: 'Contract', status: 'Paused', runs: 89, lastRun: '2 days ago' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1><Icon name="workflow" /> Workflows & Automation</h1>
          <p>Automate business processes with workflows and flows</p>
        </div>
        <button className="btn btn-primary"><Icon name="plus" /> New Workflow</button>
      </div>

      {/* Summary Stats */}
      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="workflow" /></div>
          <div className="metric-content">
            <div className="metric-value">{workflows.filter(w => w.status === 'Active').length}</div>
            <div className="metric-label">Active Workflows</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="play" /></div>
          <div className="metric-content">
            <div className="metric-value">{workflows.reduce((sum, w) => sum + w.runs, 0).toLocaleString()}</div>
            <div className="metric-label">Total Executions</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="clock" /></div>
          <div className="metric-content">
            <div className="metric-value">12</div>
            <div className="metric-label">Scheduled Jobs</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon purple"><Icon name="zap" /></div>
          <div className="metric-content">
            <div className="metric-value">8</div>
            <div className="metric-label">Process Builders</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <div className={`tab ${activeTab === 'active' ? 'active' : ''}`} onClick={() => setActiveTab('active')}>Workflows</div>
        <div className={`tab ${activeTab === 'flows' ? 'active' : ''}`} onClick={() => setActiveTab('flows')}>Flows</div>
        <div className={`tab ${activeTab === 'approvals' ? 'active' : ''}`} onClick={() => setActiveTab('approvals')}>Approval Processes</div>
        <div className={`tab ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>Execution History</div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Workflow Rules</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            <select className="form-control" style={{ width: 150 }}>
              <option>All Objects</option>
              <option>Lead</option>
              <option>Opportunity</option>
              <option>Account</option>
              <option>Case</option>
            </select>
            <select className="form-control" style={{ width: 120 }}>
              <option>All Status</option>
              <option>Active</option>
              <option>Paused</option>
            </select>
          </div>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Workflow Name</th>
                <th>Type</th>
                <th>Object</th>
                <th>Status</th>
                <th>Executions</th>
                <th>Last Run</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {workflows.map((wf, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 500 }}>{wf.name}</td>
                  <td><span className="badge gray">{wf.type}</span></td>
                  <td>{wf.object}</td>
                  <td><span className={`badge ${wf.status === 'Active' ? 'green' : 'yellow'}`}>{wf.status}</span></td>
                  <td>{wf.runs.toLocaleString()}</td>
                  <td>{wf.lastRun}</td>
                  <td>
                    <button className="btn btn-sm btn-secondary" style={{ marginRight: 4 }}>
                      <Icon name={wf.status === 'Active' ? 'pause' : 'play'} size={14} />
                    </button>
                    <button className="btn btn-sm btn-secondary"><Icon name="settings" size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// SETTINGS VIEW
// ============================================================================

export const SettingsView = () => {
  const [activeSection, setActiveSection] = useState('company');

  const settingsSections = [
    { id: 'company', name: 'Company Settings', icon: 'settings' },
    { id: 'users', name: 'Users & Permissions', icon: 'users' },
    { id: 'security', name: 'Security', icon: 'shield' },
    { id: 'data', name: 'Data Management', icon: 'database' },
    { id: 'email', name: 'Email Settings', icon: 'mail' },
    { id: 'notifications', name: 'Notifications', icon: 'bell' },
    { id: 'api', name: 'API Settings', icon: 'key' },
    { id: 'billing', name: 'Billing & Subscription', icon: 'dollarSign' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1><Icon name="settings" /> Settings</h1>
          <p>Configure your Nexus CRM instance</p>
        </div>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: '250px 1fr' }}>
        {/* Settings Navigation */}
        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: 8 }}>
            {settingsSections.map(section => (
              <div key={section.id}
                onClick={() => setActiveSection(section.id)}
                style={{
                  padding: '12px 16px',
                  borderRadius: 6,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  background: activeSection === section.id ? 'var(--primary-light)' : 'transparent',
                  color: activeSection === section.id ? 'var(--primary)' : 'var(--text-primary)',
                  marginBottom: 2,
                }}>
                <Icon name={section.icon} size={18} />
                <span style={{ fontSize: 13 }}>{section.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Settings Content */}
        <div className="card">
          {activeSection === 'company' && (
            <>
              <div className="card-header">
                <h3 className="card-title">Company Settings</h3>
              </div>
              <div style={{ maxWidth: 600 }}>
                <div className="form-group">
                  <label>Company Name</label>
                  <input type="text" className="form-control" defaultValue="Acme Corporation" />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="form-group">
                    <label>Industry</label>
                    <select className="form-control">
                      <option>Technology</option>
                      <option>Finance</option>
                      <option>Healthcare</option>
                      <option>Manufacturing</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Company Size</label>
                    <select className="form-control">
                      <option>1-50</option>
                      <option>51-200</option>
                      <option>201-1000</option>
                      <option>1000+</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Default Currency</label>
                  <select className="form-control">
                    <option>USD - US Dollar</option>
                    <option>EUR - Euro</option>
                    <option>GBP - British Pound</option>
                    <option>CAD - Canadian Dollar</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Fiscal Year Start</label>
                  <select className="form-control">
                    <option>January</option>
                    <option>February</option>
                    <option>March</option>
                    <option>April</option>
                    <option>July</option>
                    <option>October</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Timezone</label>
                  <select className="form-control">
                    <option>(GMT-08:00) Pacific Time</option>
                    <option>(GMT-05:00) Eastern Time</option>
                    <option>(GMT+00:00) UTC</option>
                    <option>(GMT+01:00) Central European Time</option>
                  </select>
                </div>
                <button className="btn btn-primary">Save Changes</button>
              </div>
            </>
          )}

          {activeSection === 'users' && (
            <>
              <div className="card-header">
                <h3 className="card-title">Users & Permissions</h3>
                <button className="btn btn-primary btn-sm"><Icon name="plus" size={14} /> Add User</button>
              </div>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Last Login</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { name: 'John Admin', email: 'john@company.com', role: 'System Administrator', status: 'Active', lastLogin: '2 hours ago' },
                    { name: 'Sarah Manager', email: 'sarah@company.com', role: 'Sales Manager', status: 'Active', lastLogin: '1 hour ago' },
                    { name: 'Mike Rep', email: 'mike@company.com', role: 'Sales Rep', status: 'Active', lastLogin: '30 mins ago' },
                    { name: 'Emily Support', email: 'emily@company.com', role: 'Support Agent', status: 'Active', lastLogin: '4 hours ago' },
                  ].map((user, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: 500 }}>{user.name}</td>
                      <td>{user.email}</td>
                      <td><span className="badge blue">{user.role}</span></td>
                      <td><span className="badge green">{user.status}</span></td>
                      <td>{user.lastLogin}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          {activeSection === 'security' && (
            <>
              <div className="card-header">
                <h3 className="card-title">Security Settings</h3>
              </div>
              <div style={{ maxWidth: 600 }}>
                <div style={{ padding: '16px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Two-Factor Authentication</h4>
                      <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Require 2FA for all users</p>
                    </div>
                    <label style={{ position: 'relative', display: 'inline-block', width: 48, height: 24 }}>
                      <input type="checkbox" defaultChecked style={{ opacity: 0, width: 0, height: 0 }} />
                      <span style={{ position: 'absolute', cursor: 'pointer', inset: 0, background: 'var(--success)', borderRadius: 24, transition: '0.3s' }}>
                        <span style={{ position: 'absolute', content: '', height: 18, width: 18, left: 26, bottom: 3, background: 'white', borderRadius: '50%', transition: '0.3s' }}></span>
                      </span>
                    </label>
                  </div>
                </div>
                <div style={{ padding: '16px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>SSO (Single Sign-On)</h4>
                      <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Enable SAML-based SSO</p>
                    </div>
                    <button className="btn btn-sm btn-secondary">Configure</button>
                  </div>
                </div>
                <div style={{ padding: '16px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>IP Whitelist</h4>
                      <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Restrict access to specific IPs</p>
                    </div>
                    <button className="btn btn-sm btn-secondary">Manage</button>
                  </div>
                </div>
                <div style={{ padding: '16px 0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Session Timeout</h4>
                      <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Auto-logout after inactivity</p>
                    </div>
                    <select className="form-control" style={{ width: 120 }}>
                      <option>30 minutes</option>
                      <option>1 hour</option>
                      <option>2 hours</option>
                      <option>4 hours</option>
                      <option>8 hours</option>
                    </select>
                  </div>
                </div>
              </div>
            </>
          )}

          {(activeSection !== 'company' && activeSection !== 'users' && activeSection !== 'security') && (
            <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
              <Icon name={settingsSections.find(s => s.id === activeSection)?.icon || 'settings'} size={48} />
              <h3 style={{ marginTop: 16, color: 'var(--text-primary)' }}>{settingsSections.find(s => s.id === activeSection)?.name}</h3>
              <p>Settings panel coming soon</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// EXPORT
// ============================================================================

export default {
  IntegrationsView,
  WorkflowsView,
  SettingsView,
};
