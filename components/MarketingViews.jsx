// ============================================================================
// NEXUS MARKETING VIEWS
// Campaigns, Marketing Automation, Email Marketing, CDP
// ============================================================================

import React, { useState } from 'react';

// ============================================================================
// CAMPAIGNS VIEW
// ============================================================================

export const CampaignsView = ({ formatCurrency, formatNumber, formatPercent, formatDate, Icon, getBadgeClass }) => {
  const [activeTab, setActiveTab] = useState('active');

  const campaigns = [
    { id: 'C-001', name: 'Q1 Product Launch', type: 'Multi-Channel', status: 'Active', budget: 50000, spent: 32000, leads: 245, responses: 1850, roi: 320, start: '2024-01-01', end: '2024-03-31' },
    { id: 'C-002', name: 'Webinar Series', type: 'Event', status: 'Active', budget: 15000, spent: 8500, leads: 128, responses: 890, roi: 180, start: '2024-01-15', end: '2024-02-28' },
    { id: 'C-003', name: 'Email Nurture Program', type: 'Email', status: 'Active', budget: 5000, spent: 2200, leads: 67, responses: 4520, roi: 450, start: '2024-01-01', end: '2024-06-30' },
    { id: 'C-004', name: 'Trade Show - TechConf 2024', type: 'Event', status: 'Planned', budget: 75000, spent: 0, leads: 0, responses: 0, roi: 0, start: '2024-03-15', end: '2024-03-18' },
    { id: 'C-005', name: 'Holiday Promotion', type: 'Email', status: 'Completed', budget: 8000, spent: 7800, leads: 156, responses: 2340, roi: 285, start: '2023-12-01', end: '2023-12-31' },
  ];

  const campaignMetrics = {
    totalCampaigns: 24,
    activeCampaigns: 8,
    totalBudget: 450000,
    totalSpent: 285000,
    totalLeads: 1245,
    avgROI: 285,
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1><Icon name="zap" /> Campaigns</h1>
          <p>Manage marketing campaigns and track performance</p>
        </div>
        <button className="btn btn-primary"><Icon name="plus" /> New Campaign</button>
      </div>

      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="zap" /></div>
          <div className="metric-content">
            <div className="metric-value">{campaignMetrics.activeCampaigns}</div>
            <div className="metric-label">Active Campaigns</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="dollarSign" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(campaignMetrics.totalSpent)}</div>
            <div className="metric-label">Total Spent (YTD)</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon purple"><Icon name="target" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatNumber(campaignMetrics.totalLeads)}</div>
            <div className="metric-label">Leads Generated</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="trendingUp" /></div>
          <div className="metric-content">
            <div className="metric-value">{campaignMetrics.avgROI}%</div>
            <div className="metric-label">Average ROI</div>
          </div>
        </div>
      </div>

      <div className="tabs">
        <div className={`tab ${activeTab === 'active' ? 'active' : ''}`} onClick={() => setActiveTab('active')}>Active ({campaigns.filter(c => c.status === 'Active').length})</div>
        <div className={`tab ${activeTab === 'planned' ? 'active' : ''}`} onClick={() => setActiveTab('planned')}>Planned</div>
        <div className={`tab ${activeTab === 'completed' ? 'active' : ''}`} onClick={() => setActiveTab('completed')}>Completed</div>
        <div className={`tab ${activeTab === 'all' ? 'active' : ''}`} onClick={() => setActiveTab('all')}>All Campaigns</div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Campaign List</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            <input type="text" className="form-control" placeholder="Search campaigns..." style={{ width: 200 }} />
            <select className="form-control" style={{ width: 120 }}>
              <option>All Types</option>
              <option>Email</option>
              <option>Event</option>
              <option>Multi-Channel</option>
              <option>Social</option>
            </select>
          </div>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Campaign Name</th>
                <th>Type</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Budget</th>
                <th style={{ textAlign: 'right' }}>Spent</th>
                <th style={{ textAlign: 'right' }}>Leads</th>
                <th style={{ textAlign: 'right' }}>ROI</th>
                <th>Duration</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.filter(c => activeTab === 'all' || c.status.toLowerCase() === activeTab).map((campaign, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 500 }}>{campaign.name}</td>
                  <td><span className="badge gray">{campaign.type}</span></td>
                  <td><span className={`badge ${getBadgeClass(campaign.status)}`}>{campaign.status}</span></td>
                  <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(campaign.budget)}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                    <div>
                      {formatCurrency(campaign.spent)}
                      <div className="progress-bar" style={{ marginTop: 4, height: 4 }}>
                        <div className="progress-fill blue" style={{ width: `${(campaign.spent / campaign.budget) * 100}%` }}></div>
                      </div>
                    </div>
                  </td>
                  <td style={{ textAlign: 'right' }}>{formatNumber(campaign.leads)}</td>
                  <td style={{ textAlign: 'right', color: campaign.roi > 200 ? 'var(--success)' : campaign.roi > 100 ? 'var(--warning)' : 'var(--text-secondary)' }}>
                    {campaign.roi > 0 ? `${campaign.roi}%` : '-'}
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{campaign.start} - {campaign.end}</td>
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
// MARKETING AUTOMATION VIEW
// ============================================================================

export const MarketingAutomationView = ({ formatNumber, formatPercent, Icon, getBadgeClass }) => {
  const automations = [
    { name: 'Welcome Series', type: 'Email Sequence', status: 'Active', enrolled: 1245, completed: 892, conversionRate: 18.5, lastRun: '2 mins ago' },
    { name: 'Lead Nurture - Enterprise', type: 'Multi-Step', status: 'Active', enrolled: 456, completed: 234, conversionRate: 24.2, lastRun: '15 mins ago' },
    { name: 'Re-engagement Campaign', type: 'Email Sequence', status: 'Active', enrolled: 890, completed: 456, conversionRate: 12.8, lastRun: '1 hour ago' },
    { name: 'Webinar Follow-up', type: 'Multi-Step', status: 'Paused', enrolled: 234, completed: 189, conversionRate: 32.1, lastRun: '2 days ago' },
    { name: 'Trial Expiry Reminder', type: 'Triggered', status: 'Active', enrolled: 567, completed: 423, conversionRate: 28.5, lastRun: '30 mins ago' },
  ];

  const triggers = [
    { name: 'Form Submission', count: 2456, icon: 'fileText' },
    { name: 'Page Visit', count: 12890, icon: 'eye' },
    { name: 'Email Open', count: 8945, icon: 'mail' },
    { name: 'Link Click', count: 4521, icon: 'link' },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1><Icon name="workflow" /> Marketing Automation</h1>
          <p>Automated workflows and customer journeys</p>
        </div>
        <button className="btn btn-primary"><Icon name="plus" /> New Automation</button>
      </div>

      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="workflow" /></div>
          <div className="metric-content">
            <div className="metric-value">12</div>
            <div className="metric-label">Active Automations</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="users" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatNumber(3892)}</div>
            <div className="metric-label">Currently Enrolled</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon purple"><Icon name="mail" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatNumber(24560)}</div>
            <div className="metric-label">Emails Sent (MTD)</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="trendingUp" /></div>
          <div className="metric-content">
            <div className="metric-value">21.4%</div>
            <div className="metric-label">Avg Conversion Rate</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Active Automations</h3>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Automation</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Enrolled</th>
                  <th style={{ textAlign: 'right' }}>Conv %</th>
                </tr>
              </thead>
              <tbody>
                {automations.map((auto, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500 }}>{auto.name}</td>
                    <td><span className="badge gray">{auto.type}</span></td>
                    <td><span className={`badge ${getBadgeClass(auto.status)}`}>{auto.status}</span></td>
                    <td style={{ textAlign: 'right' }}>{formatNumber(auto.enrolled)}</td>
                    <td style={{ textAlign: 'right', color: auto.conversionRate > 20 ? 'var(--success)' : 'inherit' }}>
                      {formatPercent(auto.conversionRate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Trigger Events (Last 30 Days)</h3>
          </div>
          {triggers.map((trigger, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: i < triggers.length - 1 ? '1px solid var(--border)' : 'none' }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--bg-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={trigger.icon} size={18} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500, fontSize: 13 }}>{trigger.name}</div>
              </div>
              <div style={{ fontWeight: 600, fontSize: 15 }}>{formatNumber(trigger.count)}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

// ============================================================================
// CDP (CUSTOMER DATA PLATFORM) VIEW
// ============================================================================

export const CDPView = ({ formatNumber, formatPercent, Icon, getBadgeClass }) => {
  const segments = [
    { name: 'High-Value Customers', profiles: 2456, criteria: 'LTV > $10K, Active', status: 'Active', lastUpdated: '2 hours ago' },
    { name: 'At-Risk Customers', profiles: 456, criteria: 'No activity 30+ days', status: 'Active', lastUpdated: '1 hour ago' },
    { name: 'Recent Purchasers', profiles: 1234, criteria: 'Purchase in last 7 days', status: 'Active', lastUpdated: '30 mins ago' },
    { name: 'Newsletter Subscribers', profiles: 8945, criteria: 'Email opt-in = true', status: 'Active', lastUpdated: '1 hour ago' },
    { name: 'Enterprise Prospects', profiles: 234, criteria: 'Company size > 500', status: 'Active', lastUpdated: '4 hours ago' },
  ];

  const eventStats = [
    { event: 'Page View', count: 245680, pct: 66 },
    { event: 'Email Open', count: 68450, pct: 19 },
    { event: 'Purchase', count: 24560, pct: 7 },
    { event: 'Form Submit', count: 18920, pct: 5 },
    { event: 'Other', count: 12450, pct: 3 },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1><Icon name="users" /> Customer Data Platform</h1>
          <p>Unified customer profiles and segmentation</p>
        </div>
        <button className="btn btn-primary"><Icon name="plus" /> New Segment</button>
      </div>

      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="users" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatNumber(45280)}</div>
            <div className="metric-label">Total Profiles</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="activity" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatNumber(128450)}</div>
            <div className="metric-label">Events (30 Days)</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon purple"><Icon name="layers" /></div>
          <div className="metric-content">
            <div className="metric-value">24</div>
            <div className="metric-label">Active Segments</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="check" /></div>
          <div className="metric-content">
            <div className="metric-value">72%</div>
            <div className="metric-label">Data Quality Score</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Customer Segments</h3>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Segment Name</th>
                  <th style={{ textAlign: 'right' }}>Profiles</th>
                  <th>Status</th>
                  <th>Last Updated</th>
                </tr>
              </thead>
              <tbody>
                {segments.map((seg, i) => (
                  <tr key={i}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{seg.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{seg.criteria}</div>
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>{formatNumber(seg.profiles)}</td>
                    <td><span className={`badge ${getBadgeClass(seg.status)}`}>{seg.status}</span></td>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{seg.lastUpdated}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Event Distribution (30 Days)</h3>
          </div>
          {eventStats.map((stat, i) => (
            <div key={i} style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 13 }}>{stat.event}</span>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{formatNumber(stat.count)} ({stat.pct}%)</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill blue" style={{ width: `${stat.pct}%` }}></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Identity Resolution */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Identity Resolution</h3>
        </div>
        <div className="grid-4">
          {[
            { label: 'Known Profiles', value: 32450, pct: 72 },
            { label: 'Anonymous Visitors', value: 12830, pct: 28 },
            { label: 'Merged Profiles', value: 4560, pct: 10 },
            { label: 'Cross-Device Matches', value: 8920, pct: 20 },
          ].map((stat, i) => (
            <div key={i} style={{ padding: 16, background: 'var(--bg-hover)', borderRadius: 8, textAlign: 'center' }}>
              <div style={{ fontSize: 24, fontWeight: 700 }}>{formatNumber(stat.value)}</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{stat.label}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>({stat.pct}%)</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

// ============================================================================
// KNOWLEDGE BASE VIEW
// ============================================================================

export const KnowledgeBaseView = ({ formatNumber, Icon, getBadgeClass }) => {
  const articles = [
    { id: 'KB-001', title: 'Getting Started with Nexus CRM', category: 'Setup', views: 4562, helpful: 89, status: 'Published', updated: '2024-01-25' },
    { id: 'KB-002', title: 'How to Import Contacts', category: 'Data Management', views: 2341, helpful: 92, status: 'Published', updated: '2024-01-20' },
    { id: 'KB-003', title: 'Setting Up Email Integration', category: 'Integrations', views: 1890, helpful: 85, status: 'Published', updated: '2024-01-18' },
    { id: 'KB-004', title: 'Creating Custom Reports', category: 'Analytics', views: 1567, helpful: 78, status: 'Published', updated: '2024-01-15' },
    { id: 'KB-005', title: 'API Authentication Guide', category: 'Developer', views: 890, helpful: 94, status: 'Draft', updated: '2024-01-28' },
  ];

  const categories = [
    { name: 'Setup', articles: 24, icon: 'settings' },
    { name: 'Data Management', articles: 18, icon: 'database' },
    { name: 'Integrations', articles: 32, icon: 'share2' },
    { name: 'Analytics', articles: 15, icon: 'barChart' },
    { name: 'Developer', articles: 28, icon: 'code' },
    { name: 'Troubleshooting', articles: 45, icon: 'alertCircle' },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1><Icon name="book" /> Knowledge Base</h1>
          <p>Self-service documentation and help articles</p>
        </div>
        <button className="btn btn-primary"><Icon name="plus" /> New Article</button>
      </div>

      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="fileText" /></div>
          <div className="metric-content">
            <div className="metric-value">162</div>
            <div className="metric-label">Total Articles</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="eye" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatNumber(45680)}</div>
            <div className="metric-label">Views (MTD)</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon purple"><Icon name="thumbsUp" /></div>
          <div className="metric-content">
            <div className="metric-value">87%</div>
            <div className="metric-label">Helpful Rate</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="search" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatNumber(8920)}</div>
            <div className="metric-label">Searches (MTD)</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Categories</h3>
          </div>
          <div className="grid-2">
            {categories.map((cat, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, border: '1px solid var(--border)', borderRadius: 8, cursor: 'pointer' }}>
                <div style={{ width: 40, height: 40, borderRadius: 8, background: 'var(--bg-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={cat.icon} size={20} />
                </div>
                <div>
                  <div style={{ fontWeight: 500, fontSize: 14 }}>{cat.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{cat.articles} articles</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Popular Articles</h3>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Article</th>
                  <th style={{ textAlign: 'right' }}>Views</th>
                  <th style={{ textAlign: 'right' }}>Helpful</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {articles.map((article, i) => (
                  <tr key={i}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{article.title}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{article.category}</div>
                    </td>
                    <td style={{ textAlign: 'right' }}>{formatNumber(article.views)}</td>
                    <td style={{ textAlign: 'right', color: article.helpful >= 90 ? 'var(--success)' : 'inherit' }}>{article.helpful}%</td>
                    <td><span className={`badge ${getBadgeClass(article.status)}`}>{article.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

export default {
  CampaignsView,
  MarketingAutomationView,
  CDPView,
  KnowledgeBaseView,
};
