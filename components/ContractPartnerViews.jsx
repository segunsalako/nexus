// ============================================================================
// NEXUS CONTRACT & PARTNER VIEWS
// CLM (Contract Lifecycle Management), PRM (Partner Relationship Management)
// ============================================================================

import React, { useState } from 'react';

// ============================================================================
// CLM (CONTRACT LIFECYCLE MANAGEMENT) VIEW
// ============================================================================

export const ContractsCLMView = ({ formatCurrency, formatNumber, formatDate, Icon, getBadgeClass }) => {
  const [activeTab, setActiveTab] = useState('all');

  const contracts = [
    { id: 'CTR-2024-001', name: 'Acme Corp Master Agreement', counterparty: 'Acme Corporation', type: 'Master Agreement', value: 500000, status: 'Active', startDate: '2024-01-01', endDate: '2026-12-31', renewal: 'Auto', owner: 'Legal Team' },
    { id: 'CTR-2024-002', name: 'TechStart SaaS License', counterparty: 'TechStart Inc', type: 'SaaS Agreement', value: 85000, status: 'Pending Signature', startDate: '2024-02-01', endDate: '2025-01-31', renewal: 'Manual', owner: 'Sarah Johnson' },
    { id: 'CTR-2024-003', name: 'DataFlow NDA', counterparty: 'DataFlow Ltd', type: 'NDA', value: 0, status: 'Draft', startDate: '2024-01-28', endDate: '2027-01-28', renewal: 'None', owner: 'Mike Williams' },
    { id: 'CTR-2023-089', name: 'CloudTech Services', counterparty: 'CloudTech', type: 'Services Agreement', value: 250000, status: 'Active', startDate: '2023-06-01', endDate: '2024-05-31', renewal: 'Auto', owner: 'Legal Team' },
    { id: 'CTR-2023-045', name: 'InnovateCo Partnership', counterparty: 'InnovateCo', type: 'Partnership Agreement', value: 150000, status: 'Expiring Soon', startDate: '2023-02-15', endDate: '2024-02-14', renewal: 'Manual', owner: 'Lisa Chen' },
  ];

  const contractMetrics = {
    total: 156,
    active: 124,
    pendingSignature: 18,
    expiringSoon: 12,
    totalValue: 8500000,
  };

  const templates = [
    { name: 'Master Services Agreement', uses: 45, lastUpdated: '2024-01-15' },
    { name: 'SaaS Subscription Agreement', uses: 89, lastUpdated: '2024-01-20' },
    { name: 'Non-Disclosure Agreement', uses: 234, lastUpdated: '2024-01-10' },
    { name: 'Statement of Work', uses: 67, lastUpdated: '2024-01-18' },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1><Icon name="fileContract" /> Contract Lifecycle Management</h1>
          <p>Manage contracts from creation to renewal</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary"><Icon name="fileText" /> Templates</button>
          <button className="btn btn-primary"><Icon name="plus" /> New Contract</button>
        </div>
      </div>

      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="fileText" /></div>
          <div className="metric-content">
            <div className="metric-value">{contractMetrics.active}</div>
            <div className="metric-label">Active Contracts</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="clock" /></div>
          <div className="metric-content">
            <div className="metric-value">{contractMetrics.pendingSignature}</div>
            <div className="metric-label">Pending Signature</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon red"><Icon name="alertCircle" /></div>
          <div className="metric-content">
            <div className="metric-value">{contractMetrics.expiringSoon}</div>
            <div className="metric-label">Expiring (30 Days)</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="dollarSign" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(contractMetrics.totalValue)}</div>
            <div className="metric-label">Total Contract Value</div>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: '2fr 1fr' }}>
        {/* Contracts List */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Contracts</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              <input type="text" className="form-control" placeholder="Search contracts..." style={{ width: 180 }} />
              <select className="form-control" style={{ width: 130 }}>
                <option>All Status</option>
                <option>Active</option>
                <option>Pending Signature</option>
                <option>Draft</option>
                <option>Expiring Soon</option>
              </select>
            </div>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Contract</th>
                  <th>Counterparty</th>
                  <th>Type</th>
                  <th style={{ textAlign: 'right' }}>Value</th>
                  <th>Status</th>
                  <th>Expiration</th>
                </tr>
              </thead>
              <tbody>
                {contracts.map((contract, i) => (
                  <tr key={i}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{contract.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{contract.id}</div>
                    </td>
                    <td>{contract.counterparty}</td>
                    <td><span className="badge gray">{contract.type}</span></td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{contract.value > 0 ? formatCurrency(contract.value) : '-'}</td>
                    <td>
                      <span className={`badge ${
                        contract.status === 'Active' ? 'green' : 
                        contract.status === 'Pending Signature' ? 'yellow' : 
                        contract.status === 'Draft' ? 'gray' : 
                        contract.status === 'Expiring Soon' ? 'red' : 'blue'
                      }`}>{contract.status}</span>
                    </td>
                    <td style={{ fontSize: 12 }}>{formatDate(contract.endDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Templates & Quick Actions */}
        <div>
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Contract Templates</h3>
            </div>
            {templates.map((template, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < templates.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <div>
                  <div style={{ fontWeight: 500, fontSize: 13 }}>{template.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Used {template.uses} times</div>
                </div>
                <button className="btn btn-sm btn-secondary">Use</button>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">E-Signature Queue</h3>
            </div>
            <div style={{ textAlign: 'center', padding: 16 }}>
              <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--warning)' }}>18</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Awaiting Signatures</div>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }}>Send Reminders</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// ============================================================================
// PRM (PARTNER RELATIONSHIP MANAGEMENT) VIEW
// ============================================================================

export const PartnersPRMView = ({ formatCurrency, formatNumber, formatPercent, Icon, getBadgeClass }) => {
  const [activeTab, setActiveTab] = useState('partners');

  const partners = [
    { id: 'P-001', name: 'Tech Solutions Inc', tier: 'Diamond', type: 'Reseller', revenue: 1250000, deals: 24, certs: 8, status: 'Active', joined: '2021-03-15' },
    { id: 'P-002', name: 'Cloud Integrators', tier: 'Platinum', type: 'SI', revenue: 850000, deals: 18, certs: 6, status: 'Active', joined: '2022-01-10' },
    { id: 'P-003', name: 'Digital Agency Pro', tier: 'Gold', type: 'Referral', revenue: 425000, deals: 12, certs: 4, status: 'Active', joined: '2022-06-22' },
    { id: 'P-004', name: 'Enterprise Systems', tier: 'Silver', type: 'Reseller', revenue: 180000, deals: 6, certs: 2, status: 'Active', joined: '2023-02-01' },
    { id: 'P-005', name: 'StartupBoost', tier: 'Bronze', type: 'Referral', revenue: 45000, deals: 3, certs: 1, status: 'Pending', joined: '2024-01-15' },
  ];

  const dealRegistrations = [
    { id: 'DR-2024-045', partner: 'Tech Solutions Inc', account: 'MegaCorp', value: 350000, status: 'Approved', submitted: '2024-01-20', expires: '2024-04-20' },
    { id: 'DR-2024-044', partner: 'Cloud Integrators', account: 'DataPro LLC', value: 125000, status: 'Pending', submitted: '2024-01-25', expires: '2024-04-25' },
    { id: 'DR-2024-043', partner: 'Digital Agency Pro', account: 'RetailMax', value: 85000, status: 'Approved', submitted: '2024-01-18', expires: '2024-04-18' },
    { id: 'DR-2024-042', partner: 'Tech Solutions Inc', account: 'FinanceHub', value: 275000, status: 'Won', submitted: '2024-01-10', expires: '2024-04-10' },
  ];

  const tierBreakdown = [
    { tier: 'Diamond', count: 3, revenue: 3750000, color: 'var(--cyan)' },
    { tier: 'Platinum', count: 8, revenue: 2400000, color: 'var(--purple)' },
    { tier: 'Gold', count: 15, revenue: 1800000, color: 'var(--warning)' },
    { tier: 'Silver', count: 28, revenue: 950000, color: 'var(--text-secondary)' },
    { tier: 'Bronze', count: 33, revenue: 350000, color: '#cd7f32' },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1><Icon name="handshake" /> Partner Relationship Management</h1>
          <p>Manage partner ecosystem and deal registrations</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary"><Icon name="clipboard" /> Deal Reg</button>
          <button className="btn btn-primary"><Icon name="plus" /> Add Partner</button>
        </div>
      </div>

      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="handshake" /></div>
          <div className="metric-content">
            <div className="metric-value">87</div>
            <div className="metric-label">Active Partners</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="dollarSign" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(9250000)}</div>
            <div className="metric-label">Partner Revenue (YTD)</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon purple"><Icon name="clipboard" /></div>
          <div className="metric-content">
            <div className="metric-value">34</div>
            <div className="metric-label">Open Deal Regs</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="dollarSign" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(450000)}</div>
            <div className="metric-label">MDF Available</div>
          </div>
        </div>
      </div>

      <div className="tabs">
        <div className={`tab ${activeTab === 'partners' ? 'active' : ''}`} onClick={() => setActiveTab('partners')}>Partners</div>
        <div className={`tab ${activeTab === 'dealreg' ? 'active' : ''}`} onClick={() => setActiveTab('dealreg')}>Deal Registration</div>
        <div className={`tab ${activeTab === 'mdf' ? 'active' : ''}`} onClick={() => setActiveTab('mdf')}>MDF Requests</div>
        <div className={`tab ${activeTab === 'training' ? 'active' : ''}`} onClick={() => setActiveTab('training')}>Training & Certs</div>
      </div>

      {activeTab === 'partners' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Partner Directory</h3>
              <input type="text" className="form-control" placeholder="Search partners..." style={{ width: 180 }} />
            </div>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Partner</th>
                    <th>Tier</th>
                    <th>Type</th>
                    <th style={{ textAlign: 'right' }}>Revenue</th>
                    <th style={{ textAlign: 'right' }}>Deals</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {partners.map((partner, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: 500 }}>{partner.name}</td>
                      <td>
                        <span className={`badge ${
                          partner.tier === 'Diamond' ? 'cyan' :
                          partner.tier === 'Platinum' ? 'purple' :
                          partner.tier === 'Gold' ? 'yellow' :
                          partner.tier === 'Silver' ? 'gray' : 'gray'
                        }`} style={{ 
                          background: partner.tier === 'Diamond' ? '#ecfeff' : undefined,
                          color: partner.tier === 'Diamond' ? '#0891b2' : undefined,
                        }}>{partner.tier}</span>
                      </td>
                      <td><span className="badge gray">{partner.type}</span></td>
                      <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(partner.revenue)}</td>
                      <td style={{ textAlign: 'right' }}>{partner.deals}</td>
                      <td><span className={`badge ${getBadgeClass(partner.status)}`}>{partner.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Partners by Tier</h3>
            </div>
            {tierBreakdown.map((tier, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: i < tierBreakdown.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <div style={{ width: 12, height: 12, borderRadius: 3, background: tier.color }}></div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 500, fontSize: 13 }}>{tier.tier}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{tier.count} partners</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{formatCurrency(tier.revenue)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'dealreg' && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Deal Registrations</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              <select className="form-control" style={{ width: 130 }}>
                <option>All Status</option>
                <option>Pending</option>
                <option>Approved</option>
                <option>Won</option>
                <option>Expired</option>
              </select>
              <button className="btn btn-primary btn-sm"><Icon name="plus" /> New Registration</button>
            </div>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Registration ID</th>
                  <th>Partner</th>
                  <th>Account</th>
                  <th style={{ textAlign: 'right' }}>Est. Value</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Expires</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {dealRegistrations.map((deal, i) => (
                  <tr key={i}>
                    <td style={{ fontFamily: 'monospace', fontWeight: 500 }}>{deal.id}</td>
                    <td>{deal.partner}</td>
                    <td>{deal.account}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(deal.value)}</td>
                    <td>
                      <span className={`badge ${
                        deal.status === 'Approved' ? 'green' :
                        deal.status === 'Pending' ? 'yellow' :
                        deal.status === 'Won' ? 'blue' : 'gray'
                      }`}>{deal.status}</span>
                    </td>
                    <td>{deal.submitted}</td>
                    <td>{deal.expires}</td>
                    <td>
                      {deal.status === 'Pending' && (
                        <>
                          <button className="btn btn-sm btn-primary" style={{ marginRight: 4 }}>Approve</button>
                          <button className="btn btn-sm btn-secondary">Reject</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {(activeTab === 'mdf' || activeTab === 'training') && (
        <div className="card">
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
            <Icon name={activeTab === 'mdf' ? 'dollarSign' : 'award'} size={48} />
            <h3 style={{ marginTop: 16, color: 'var(--text-primary)' }}>
              {activeTab === 'mdf' ? 'MDF Management' : 'Training & Certifications'}
            </h3>
            <p>Full module available in backend service</p>
          </div>
        </div>
      )}
    </>
  );
};

// ============================================================================
// SUBSCRIPTIONS VIEW
// ============================================================================

export const SubscriptionsView = ({ formatCurrency, formatNumber, formatPercent, formatDate, Icon, getBadgeClass }) => {
  const subscriptions = [
    { id: 'SUB-001', customer: 'Acme Corporation', plan: 'Enterprise', mrr: 4500, status: 'Active', startDate: '2023-06-01', nextBilling: '2024-02-01', seats: 50 },
    { id: 'SUB-002', customer: 'TechStart Inc', plan: 'Professional', mrr: 1200, status: 'Active', startDate: '2023-09-15', nextBilling: '2024-02-15', seats: 15 },
    { id: 'SUB-003', customer: 'DataFlow Ltd', plan: 'Enterprise', mrr: 3800, status: 'Active', startDate: '2023-03-01', nextBilling: '2024-02-01', seats: 40 },
    { id: 'SUB-004', customer: 'CloudTech', plan: 'Starter', mrr: 299, status: 'Trial', startDate: '2024-01-15', nextBilling: '2024-02-15', seats: 5 },
    { id: 'SUB-005', customer: 'InnovateCo', plan: 'Professional', mrr: 1200, status: 'Past Due', startDate: '2023-07-01', nextBilling: '2024-01-01', seats: 12 },
  ];

  const metrics = {
    mrr: 485000,
    arr: 5820000,
    activeSubscriptions: 342,
    churnRate: 2.8,
    avgRevPerAccount: 1418,
    netRevRetention: 112,
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1><Icon name="repeat" /> Subscriptions</h1>
          <p>Manage recurring revenue and subscription billing</p>
        </div>
        <button className="btn btn-primary"><Icon name="plus" /> New Subscription</button>
      </div>

      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="dollarSign" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(metrics.mrr)}</div>
            <div className="metric-label">Monthly Recurring Revenue</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="trendingUp" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(metrics.arr)}</div>
            <div className="metric-label">Annual Recurring Revenue</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon purple"><Icon name="users" /></div>
          <div className="metric-content">
            <div className="metric-value">{metrics.activeSubscriptions}</div>
            <div className="metric-label">Active Subscriptions</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="alertCircle" /></div>
          <div className="metric-content">
            <div className="metric-value">{metrics.churnRate}%</div>
            <div className="metric-label">Monthly Churn Rate</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">MRR by Plan</h3>
          </div>
          {[
            { plan: 'Enterprise', mrr: 285000, subs: 65, color: 'var(--purple)' },
            { plan: 'Professional', mrr: 156000, subs: 130, color: 'var(--primary)' },
            { plan: 'Starter', mrr: 44000, subs: 147, color: 'var(--success)' },
          ].map((p, i) => (
            <div key={i} style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontWeight: 500 }}>{p.plan}</span>
                <span style={{ fontWeight: 600 }}>{formatCurrency(p.mrr)}</span>
              </div>
              <div className="progress-bar" style={{ height: 8 }}>
                <div className="progress-fill" style={{ width: `${(p.mrr / metrics.mrr) * 100}%`, background: p.color }}></div>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{p.subs} subscriptions</div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Key Metrics</h3>
          </div>
          <div className="grid-2">
            {[
              { label: 'ARPA', value: formatCurrency(metrics.avgRevPerAccount), desc: 'Avg Revenue Per Account' },
              { label: 'NRR', value: `${metrics.netRevRetention}%`, desc: 'Net Revenue Retention' },
              { label: 'Expansion MRR', value: formatCurrency(24500), desc: 'This Month' },
              { label: 'Churned MRR', value: formatCurrency(13500), desc: 'This Month' },
            ].map((m, i) => (
              <div key={i} style={{ padding: 16, background: 'var(--bg-hover)', borderRadius: 8, textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 700 }}>{m.value}</div>
                <div style={{ fontSize: 12, fontWeight: 500, marginTop: 4 }}>{m.label}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{m.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Active Subscriptions</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            <select className="form-control" style={{ width: 130 }}>
              <option>All Plans</option>
              <option>Enterprise</option>
              <option>Professional</option>
              <option>Starter</option>
            </select>
            <select className="form-control" style={{ width: 130 }}>
              <option>All Status</option>
              <option>Active</option>
              <option>Trial</option>
              <option>Past Due</option>
            </select>
          </div>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Plan</th>
                <th style={{ textAlign: 'right' }}>MRR</th>
                <th style={{ textAlign: 'right' }}>Seats</th>
                <th>Status</th>
                <th>Start Date</th>
                <th>Next Billing</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {subscriptions.map((sub, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 500 }}>{sub.customer}</td>
                  <td>
                    <span className={`badge ${
                      sub.plan === 'Enterprise' ? 'purple' :
                      sub.plan === 'Professional' ? 'blue' : 'green'
                    }`}>{sub.plan}</span>
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>{formatCurrency(sub.mrr)}</td>
                  <td style={{ textAlign: 'right' }}>{sub.seats}</td>
                  <td>
                    <span className={`badge ${
                      sub.status === 'Active' ? 'green' :
                      sub.status === 'Trial' ? 'blue' :
                      sub.status === 'Past Due' ? 'red' : 'gray'
                    }`}>{sub.status}</span>
                  </td>
                  <td>{formatDate(sub.startDate)}</td>
                  <td>{formatDate(sub.nextBilling)}</td>
                  <td>
                    <button className="icon-btn"><Icon name="edit" size={16} /></button>
                    <button className="icon-btn"><Icon name="settings" size={16} /></button>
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

export default {
  ContractsCLMView,
  PartnersPRMView,
  SubscriptionsView,
};
