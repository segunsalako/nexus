// ============================================================================
// NEXUS CRM VIEWS - SALES & CRM MODULE INTERFACES
// Leads, Contacts, Accounts, Opportunities, Pipeline
// ============================================================================

import React, { useState } from 'react';

// ============================================================================
// LEADS VIEW
// ============================================================================

export const LeadsView = ({ formatCurrency, formatNumber, formatDate, Icon, getBadgeClass, getAvatarColor, getInitials }) => {
  const [viewMode, setViewMode] = useState('table');
  const [selectedLead, setSelectedLead] = useState(null);

  const leads = [
    { id: 'L-001', name: 'John Smith', company: 'Acme Corporation', email: 'john@acme.com', phone: '(555) 123-4567', status: 'New', score: 92, source: 'Website', owner: 'Sarah Johnson', created: '2024-01-28' },
    { id: 'L-002', name: 'Emily Davis', company: 'TechStart Inc', email: 'emily@techstart.com', phone: '(555) 234-5678', status: 'Working', score: 78, source: 'Referral', owner: 'Mike Williams', created: '2024-01-27' },
    { id: 'L-003', name: 'Michael Brown', company: 'DataFlow Ltd', email: 'michael@dataflow.com', phone: '(555) 345-6789', status: 'Qualified', score: 85, source: 'Event', owner: 'Sarah Johnson', created: '2024-01-26' },
    { id: 'L-004', name: 'Sarah Wilson', company: 'CloudTech', email: 'sarah@cloudtech.com', phone: '(555) 456-7890', status: 'New', score: 65, source: 'LinkedIn', owner: 'Lisa Chen', created: '2024-01-25' },
    { id: 'L-005', name: 'David Lee', company: 'InnovateCo', email: 'david@innovateco.com', phone: '(555) 567-8901', status: 'Nurturing', score: 58, source: 'Webinar', owner: 'Mike Williams', created: '2024-01-24' },
  ];

  const leadStats = [
    { label: 'New', count: 45, color: 'blue' },
    { label: 'Working', count: 32, color: 'purple' },
    { label: 'Qualified', count: 28, color: 'green' },
    { label: 'Nurturing', count: 18, color: 'yellow' },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1><Icon name="target" /> Leads</h1>
          <p>Manage and qualify your sales leads</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary"><Icon name="upload" /> Import</button>
          <button className="btn btn-primary"><Icon name="plus" /> New Lead</button>
        </div>
      </div>

      <div className="grid-4">
        {leadStats.map((stat, i) => (
          <div key={i} className="metric-card">
            <div className={`metric-icon ${stat.color}`}><Icon name="target" /></div>
            <div className="metric-content">
              <div className="metric-value">{stat.count}</div>
              <div className="metric-label">{stat.label} Leads</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">All Leads</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            <input type="text" className="form-control" placeholder="Search leads..." style={{ width: 200 }} />
            <select className="form-control" style={{ width: 120 }}>
              <option>All Status</option>
              <option>New</option>
              <option>Working</option>
              <option>Qualified</option>
              <option>Nurturing</option>
            </select>
            <select className="form-control" style={{ width: 120 }}>
              <option>All Sources</option>
              <option>Website</option>
              <option>Referral</option>
              <option>Event</option>
              <option>LinkedIn</option>
            </select>
          </div>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Lead</th>
                <th>Company</th>
                <th>Email</th>
                <th>Status</th>
                <th>Score</th>
                <th>Source</th>
                <th>Owner</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead, i) => (
                <tr key={i} onClick={() => setSelectedLead(lead)} style={{ cursor: 'pointer' }}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="avatar avatar-sm" style={{ background: getAvatarColor(lead.name) }}>{getInitials(lead.name)}</div>
                      <span style={{ fontWeight: 500 }}>{lead.name}</span>
                    </div>
                  </td>
                  <td>{lead.company}</td>
                  <td style={{ color: 'var(--primary)' }}>{lead.email}</td>
                  <td><span className={`badge ${getBadgeClass(lead.status)}`}>{lead.status}</span></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ 
                        width: 28, height: 28, borderRadius: '50%', 
                        background: lead.score >= 80 ? 'var(--success-light)' : lead.score >= 60 ? 'var(--warning-light)' : 'var(--bg-hover)',
                        color: lead.score >= 80 ? 'var(--success)' : lead.score >= 60 ? 'var(--warning)' : 'var(--text-secondary)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700
                      }}>{lead.score}</div>
                    </div>
                  </td>
                  <td><span className="badge gray">{lead.source}</span></td>
                  <td>{lead.owner}</td>
                  <td>{formatDate(lead.created)}</td>
                  <td>
                    <button className="icon-btn"><Icon name="edit" size={16} /></button>
                    <button className="icon-btn"><Icon name="userCheck" size={16} /></button>
                  </td>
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
// CONTACTS VIEW
// ============================================================================

export const ContactsView = ({ formatCurrency, formatDate, Icon, getBadgeClass, getAvatarColor, getInitials }) => {
  const contacts = [
    { id: 'C-001', name: 'Sarah Johnson', account: 'Acme Corporation', title: 'VP of Sales', email: 'sarah@acme.com', phone: '(555) 123-4567', department: 'Sales', primary: true },
    { id: 'C-002', name: 'Mike Williams', account: 'TechStart Inc', title: 'CTO', email: 'mike@techstart.com', phone: '(555) 234-5678', department: 'Engineering', primary: true },
    { id: 'C-003', name: 'Emily Chen', account: 'Acme Corporation', title: 'Procurement Manager', email: 'emily@acme.com', phone: '(555) 345-6789', department: 'Procurement', primary: false },
    { id: 'C-004', name: 'David Brown', account: 'DataFlow Ltd', title: 'CEO', email: 'david@dataflow.com', phone: '(555) 456-7890', department: 'Executive', primary: true },
    { id: 'C-005', name: 'Lisa Park', account: 'CloudTech', title: 'IT Director', email: 'lisa@cloudtech.com', phone: '(555) 567-8901', department: 'IT', primary: true },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1><Icon name="users" /> Contacts</h1>
          <p>Manage your business contacts</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary"><Icon name="upload" /> Import</button>
          <button className="btn btn-primary"><Icon name="plus" /> New Contact</button>
        </div>
      </div>

      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="users" /></div>
          <div className="metric-content">
            <div className="metric-value">2,458</div>
            <div className="metric-label">Total Contacts</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="check" /></div>
          <div className="metric-content">
            <div className="metric-value">1,245</div>
            <div className="metric-label">Active Contacts</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon purple"><Icon name="building" /></div>
          <div className="metric-content">
            <div className="metric-value">456</div>
            <div className="metric-label">Companies</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="star" /></div>
          <div className="metric-content">
            <div className="metric-value">89</div>
            <div className="metric-label">Key Contacts</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">All Contacts</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            <input type="text" className="form-control" placeholder="Search contacts..." style={{ width: 200 }} />
            <select className="form-control" style={{ width: 150 }}>
              <option>All Accounts</option>
              <option>Acme Corporation</option>
              <option>TechStart Inc</option>
              <option>DataFlow Ltd</option>
            </select>
          </div>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Contact</th>
                <th>Account</th>
                <th>Title</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Department</th>
                <th>Primary</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((contact, i) => (
                <tr key={i}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="avatar avatar-sm" style={{ background: getAvatarColor(contact.name) }}>{getInitials(contact.name)}</div>
                      <span style={{ fontWeight: 500 }}>{contact.name}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--primary)' }}>{contact.account}</td>
                  <td>{contact.title}</td>
                  <td>{contact.email}</td>
                  <td>{contact.phone}</td>
                  <td><span className="badge gray">{contact.department}</span></td>
                  <td>{contact.primary && <Icon name="star" size={16} style={{ color: 'var(--warning)' }} />}</td>
                  <td>
                    <button className="icon-btn"><Icon name="mail" size={16} /></button>
                    <button className="icon-btn"><Icon name="phone" size={16} /></button>
                    <button className="icon-btn"><Icon name="edit" size={16} /></button>
                  </td>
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
// ACCOUNTS VIEW
// ============================================================================

export const AccountsView = ({ formatCurrency, formatNumber, Icon, getBadgeClass, getAvatarColor, getInitials }) => {
  const accounts = [
    { id: 'A-001', name: 'Acme Corporation', industry: 'Technology', type: 'Customer', revenue: 50000000, employees: 500, contacts: 12, opportunities: 3, owner: 'Sarah Johnson' },
    { id: 'A-002', name: 'TechStart Inc', industry: 'Software', type: 'Prospect', revenue: 10000000, employees: 75, contacts: 5, opportunities: 2, owner: 'Mike Williams' },
    { id: 'A-003', name: 'DataFlow Ltd', industry: 'Data Services', type: 'Customer', revenue: 25000000, employees: 150, contacts: 8, opportunities: 1, owner: 'Sarah Johnson' },
    { id: 'A-004', name: 'CloudTech', industry: 'Cloud Services', type: 'Partner', revenue: 35000000, employees: 200, contacts: 6, opportunities: 0, owner: 'Lisa Chen' },
    { id: 'A-005', name: 'InnovateCo', industry: 'Manufacturing', type: 'Prospect', revenue: 15000000, employees: 120, contacts: 3, opportunities: 1, owner: 'Mike Williams' },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1><Icon name="building" /> Accounts</h1>
          <p>Manage your customer and prospect accounts</p>
        </div>
        <button className="btn btn-primary"><Icon name="plus" /> New Account</button>
      </div>

      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="building" /></div>
          <div className="metric-content">
            <div className="metric-value">456</div>
            <div className="metric-label">Total Accounts</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="check" /></div>
          <div className="metric-content">
            <div className="metric-value">287</div>
            <div className="metric-label">Customers</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon purple"><Icon name="target" /></div>
          <div className="metric-content">
            <div className="metric-value">124</div>
            <div className="metric-label">Prospects</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="handshake" /></div>
          <div className="metric-content">
            <div className="metric-value">45</div>
            <div className="metric-label">Partners</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">All Accounts</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            <input type="text" className="form-control" placeholder="Search accounts..." style={{ width: 200 }} />
            <select className="form-control" style={{ width: 120 }}>
              <option>All Types</option>
              <option>Customer</option>
              <option>Prospect</option>
              <option>Partner</option>
            </select>
            <select className="form-control" style={{ width: 120 }}>
              <option>All Industries</option>
              <option>Technology</option>
              <option>Software</option>
              <option>Manufacturing</option>
            </select>
          </div>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Account Name</th>
                <th>Industry</th>
                <th>Type</th>
                <th style={{ textAlign: 'right' }}>Revenue</th>
                <th style={{ textAlign: 'right' }}>Employees</th>
                <th style={{ textAlign: 'right' }}>Contacts</th>
                <th style={{ textAlign: 'right' }}>Opportunities</th>
                <th>Owner</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((account, i) => (
                <tr key={i}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="avatar avatar-sm" style={{ background: getAvatarColor(account.name) }}>{getInitials(account.name)}</div>
                      <span style={{ fontWeight: 500 }}>{account.name}</span>
                    </div>
                  </td>
                  <td>{account.industry}</td>
                  <td><span className={`badge ${getBadgeClass(account.type)}`}>{account.type}</span></td>
                  <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(account.revenue)}</td>
                  <td style={{ textAlign: 'right' }}>{formatNumber(account.employees)}</td>
                  <td style={{ textAlign: 'right' }}>{account.contacts}</td>
                  <td style={{ textAlign: 'right' }}>{account.opportunities}</td>
                  <td>{account.owner}</td>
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
// OPPORTUNITIES VIEW
// ============================================================================

export const OpportunitiesView = ({ formatCurrency, formatDate, Icon, getBadgeClass, getAvatarColor, getInitials }) => {
  const [viewMode, setViewMode] = useState('pipeline');

  const stages = [
    { name: 'Discovery', deals: 8, value: 850000, color: 'var(--text-muted)' },
    { name: 'Qualification', deals: 12, value: 1200000, color: 'var(--primary)' },
    { name: 'Proposal', deals: 6, value: 1450000, color: 'var(--purple)' },
    { name: 'Negotiation', deals: 4, value: 750000, color: 'var(--warning)' },
  ];

  const opportunities = [
    { id: 'O-001', name: 'Acme Enterprise Platform', account: 'Acme Corporation', amount: 250000, stage: 'Negotiation', probability: 75, closeDate: '2024-02-15', owner: 'Sarah Johnson' },
    { id: 'O-002', name: 'TechStart Expansion', account: 'TechStart Inc', amount: 85000, stage: 'Proposal', probability: 50, closeDate: '2024-02-28', owner: 'Mike Williams' },
    { id: 'O-003', name: 'DataFlow Integration', account: 'DataFlow Ltd', amount: 125000, stage: 'Qualification', probability: 40, closeDate: '2024-03-15', owner: 'Sarah Johnson' },
    { id: 'O-004', name: 'CloudTech Upgrade', account: 'CloudTech', amount: 180000, stage: 'Negotiation', probability: 80, closeDate: '2024-02-10', owner: 'Lisa Chen' },
    { id: 'O-005', name: 'InnovateCo New Business', account: 'InnovateCo', amount: 65000, stage: 'Discovery', probability: 25, closeDate: '2024-03-30', owner: 'Mike Williams' },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1><Icon name="briefcase" /> Opportunities</h1>
          <p>Manage your sales pipeline and deals</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ display: 'flex', background: 'var(--bg-hover)', borderRadius: 6, padding: 2 }}>
            <button className={`btn btn-sm ${viewMode === 'pipeline' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setViewMode('pipeline')}>Pipeline</button>
            <button className={`btn btn-sm ${viewMode === 'table' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setViewMode('table')}>Table</button>
          </div>
          <button className="btn btn-primary"><Icon name="plus" /> New Opportunity</button>
        </div>
      </div>

      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="dollarSign" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(4250000)}</div>
            <div className="metric-label">Total Pipeline</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="trendingUp" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(3150000)}</div>
            <div className="metric-label">Weighted Pipeline</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon purple"><Icon name="briefcase" /></div>
          <div className="metric-content">
            <div className="metric-value">30</div>
            <div className="metric-label">Open Opportunities</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="clock" /></div>
          <div className="metric-content">
            <div className="metric-value">32 days</div>
            <div className="metric-label">Avg Sales Cycle</div>
          </div>
        </div>
      </div>

      {viewMode === 'pipeline' && (
        <div style={{ display: 'flex', gap: 16, overflowX: 'auto', paddingBottom: 16 }}>
          {stages.map((stage, i) => (
            <div key={i} style={{ minWidth: 280, background: 'var(--bg-hover)', borderRadius: 8, padding: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, padding: '0 4px' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{stage.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{stage.deals} deals · {formatCurrency(stage.value)}</div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {opportunities.filter(o => o.stage === stage.name).map((opp, j) => (
                  <div key={j} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, padding: 12, cursor: 'pointer' }}>
                    <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 4 }}>{opp.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>{opp.account}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 600, color: 'var(--primary)' }}>{formatCurrency(opp.amount)}</span>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{opp.probability}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div style={{ minWidth: 280, background: 'var(--success-light)', borderRadius: 8, padding: 12 }}>
            <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--success)', marginBottom: 12 }}>Closed Won</div>
            <div style={{ textAlign: 'center', padding: 20, color: 'var(--success)' }}>
              <div style={{ fontSize: 24, fontWeight: 700 }}>{formatCurrency(1850000)}</div>
              <div style={{ fontSize: 12 }}>This Month</div>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'table' && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">All Opportunities</h3>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Opportunity</th>
                  <th>Account</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                  <th>Stage</th>
                  <th>Probability</th>
                  <th>Close Date</th>
                  <th>Owner</th>
                </tr>
              </thead>
              <tbody>
                {opportunities.map((opp, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500 }}>{opp.name}</td>
                    <td>{opp.account}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(opp.amount)}</td>
                    <td><span className={`badge ${getBadgeClass(opp.stage)}`}>{opp.stage}</span></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress-bar" style={{ width: 60 }}>
                          <div className={`progress-fill ${opp.probability >= 70 ? 'green' : opp.probability >= 40 ? 'yellow' : 'blue'}`} style={{ width: `${opp.probability}%` }}></div>
                        </div>
                        <span style={{ fontSize: 12 }}>{opp.probability}%</span>
                      </div>
                    </td>
                    <td>{formatDate(opp.closeDate)}</td>
                    <td>{opp.owner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
};

// ============================================================================
// CASES VIEW (SERVICE)
// ============================================================================

export const CasesView = ({ formatDate, Icon, getBadgeClass, getAvatarColor, getInitials }) => {
  const cases = [
    { id: 'CS-1001', subject: 'Login authentication issues', account: 'Acme Corporation', contact: 'John Smith', priority: 'High', status: 'Open', type: 'Bug', created: '2024-01-28', owner: 'Support Team' },
    { id: 'CS-1002', subject: 'Feature request: Export to PDF', account: 'TechStart Inc', contact: 'Emily Davis', priority: 'Medium', status: 'In Progress', type: 'Enhancement', created: '2024-01-27', owner: 'Mike Williams' },
    { id: 'CS-1003', subject: 'Integration sync failed', account: 'DataFlow Ltd', contact: 'Michael Brown', priority: 'Critical', status: 'Escalated', type: 'Bug', created: '2024-01-26', owner: 'Engineering' },
    { id: 'CS-1004', subject: 'Billing inquiry', account: 'CloudTech', contact: 'Sarah Wilson', priority: 'Low', status: 'Pending', type: 'Question', created: '2024-01-25', owner: 'Billing Team' },
    { id: 'CS-1005', subject: 'Performance optimization', account: 'InnovateCo', contact: 'David Lee', priority: 'Medium', status: 'Resolved', type: 'Bug', created: '2024-01-24', owner: 'Support Team' },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1><Icon name="headphones" /> Cases</h1>
          <p>Manage customer support cases</p>
        </div>
        <button className="btn btn-primary"><Icon name="plus" /> New Case</button>
      </div>

      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="headphones" /></div>
          <div className="metric-content">
            <div className="metric-value">47</div>
            <div className="metric-label">Open Cases</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon red"><Icon name="alertCircle" /></div>
          <div className="metric-content">
            <div className="metric-value">5</div>
            <div className="metric-label">Critical/Escalated</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="check" /></div>
          <div className="metric-content">
            <div className="metric-value">156</div>
            <div className="metric-label">Resolved (MTD)</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="clock" /></div>
          <div className="metric-content">
            <div className="metric-value">4.2 hrs</div>
            <div className="metric-label">Avg Response Time</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">All Cases</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            <input type="text" className="form-control" placeholder="Search cases..." style={{ width: 200 }} />
            <select className="form-control" style={{ width: 120 }}>
              <option>All Status</option>
              <option>Open</option>
              <option>In Progress</option>
              <option>Escalated</option>
              <option>Resolved</option>
            </select>
            <select className="form-control" style={{ width: 120 }}>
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
                <th>Case #</th>
                <th>Subject</th>
                <th>Account</th>
                <th>Contact</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Type</th>
                <th>Created</th>
                <th>Owner</th>
              </tr>
            </thead>
            <tbody>
              {cases.map((c, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 500, fontFamily: 'monospace' }}>{c.id}</td>
                  <td>{c.subject}</td>
                  <td>{c.account}</td>
                  <td>{c.contact}</td>
                  <td><span className={`badge ${getBadgeClass(c.priority)}`}>{c.priority}</span></td>
                  <td><span className={`badge ${getBadgeClass(c.status)}`}>{c.status}</span></td>
                  <td><span className="badge gray">{c.type}</span></td>
                  <td>{formatDate(c.created)}</td>
                  <td>{c.owner}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default {
  LeadsView,
  ContactsView,
  AccountsView,
  OpportunitiesView,
  CasesView,
};
