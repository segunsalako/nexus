// ============================================================================
// NEXUS CRM/ERP - DASHBOARD PAGE
// Main dashboard with KPIs, charts, and activity feed
// ============================================================================

import React, { useState, useMemo } from 'react';
import { useQuery } from '../hooks';
import { Icon, Card, CardHeader, CardBody, Badge, Avatar, StatCard, Spinner, Button } 
from '../components/ui';


// ============================================================================
// DASHBOARD PAGE
// ============================================================================

export const DashboardPage = () => {
  const [timeRange, setTimeRange] = useState('month');

  // Fetch dashboard data
  const { data: kpis, loading: kpisLoading } = useQuery(
    () => fetch('/api/analytics/kpis').then(r => r.json()),
    []
  );

  const { data: pipeline, loading: pipelineLoading } = useQuery(
    () => fetch('/api/opportunities/pipeline/summary').then(r => r.json()),
    []
  );

  const { data: recentLeads } = useQuery(
    () => fetch('/api/leads?limit=5&sort=created_at&order=desc').then(r => r.json()),
    []
  );

  const { data: recentOpps } = useQuery(
    () => fetch('/api/opportunities?limit=5&sort=created_at&order=desc').then(r => r.json()),
    []
  );

  const { data: tasks } = useQuery(
    () => fetch('/api/tasks/my').then(r => r.json()),
    []
  );

  return (
    <div className="dashboard">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1><Icon name="home" /> Dashboard</h1>
          <p>Welcome back! Here's what's happening today.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <select 
            value={timeRange} 
            onChange={(e) => setTimeRange(e.target.value)}
            className="form-select"
            style={{ width: 'auto' }}
          >
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid">
        <StatCard
          label="Total Revenue"
          value={formatCurrency(kpis?.data?.totalRevenue || 2450000)}
          change="+12.5%"
          changeType="positive"
          icon="dollarSign"
          iconColor="success"
        />
        <StatCard
          label="Active Deals"
          value={kpis?.data?.activeDeals || 47}
          change="+8.2%"
          changeType="positive"
          icon="briefcase"
          iconColor="primary"
        />
        <StatCard
          label="New Leads"
          value={kpis?.data?.newLeads || 156}
          change="+23.1%"
          changeType="positive"
          icon="target"
          iconColor="warning"
        />
        <StatCard
          label="Win Rate"
          value={`${kpis?.data?.winRate || 68}%`}
          change="-2.3%"
          changeType="negative"
          icon="trendingUp"
          iconColor="info"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid-2" style={{ gap: '1.5rem', marginTop: '1.5rem' }}>
        {/* Pipeline Chart */}
        <Card>
          <CardHeader title="Sales Pipeline">
            <Badge variant="primary">{formatCurrency(pipeline?.data?.totalPipeline || 0)}</Badge>
          </CardHeader>
          <CardBody>
            <PipelineChart data={pipeline?.data?.stages || samplePipelineData} />
          </CardBody>
        </Card>

        {/* Revenue Chart */}
        <Card>
          <CardHeader title="Revenue Trend">
            <Badge variant="success">+18% vs last period</Badge>
          </CardHeader>
          <CardBody>
            <RevenueChart />
          </CardBody>
        </Card>

        {/* Recent Leads */}
        <Card>
          <CardHeader title="Recent Leads">
            <a href="#leads" style={{ fontSize: '0.875rem' }}>View All</a>
          </CardHeader>
          <div style={{ maxHeight: 320, overflow: 'auto' }}>
            {(recentLeads?.data || sampleLeads).map((lead, i) => (
              <div key={i} className="activity-item" style={{ padding: '0.75rem 1rem' }}>
                <Avatar name={`${lead.first_name} ${lead.last_name}`} size="sm" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>
                    {lead.first_name} {lead.last_name}
                  </div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                    {lead.company} · {lead.title || 'Unknown Title'}
                  </div>
                </div>
                <Badge variant={getLeadStatusVariant(lead.status)}>{lead.status}</Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Top Opportunities */}
        <Card>
          <CardHeader title="Top Opportunities">
            <a href="#opportunities" style={{ fontSize: '0.875rem' }}>View All</a>
          </CardHeader>
          <div style={{ maxHeight: 320, overflow: 'auto' }}>
            {(recentOpps?.data || sampleOpportunities).map((opp, i) => (
              <div key={i} className="activity-item" style={{ padding: '0.75rem 1rem' }}>
                <div style={{ 
                  width: 36, 
                  height: 36, 
                  borderRadius: 'var(--radius-lg)', 
                  background: 'var(--primary-light)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--primary)'
                }}>
                  <Icon name="briefcase" size={18} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{opp.name}</div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                    {opp.stage} · {opp.probability}% probability
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{formatCurrency(opp.amount)}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Close: {formatDate(opp.close_date)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* My Tasks */}
        <Card>
          <CardHeader title="My Tasks">
            <Badge variant="warning">{(tasks?.data || []).length} pending</Badge>
          </CardHeader>
          <div style={{ maxHeight: 320, overflow: 'auto' }}>
            {(tasks?.data || sampleTasks).map((task, i) => (
              <div key={i} className="activity-item" style={{ padding: '0.75rem 1rem' }}>
                <input 
                  type="checkbox" 
                  checked={task.status === 'Completed'}
                  onChange={() => {}}
                  style={{ marginRight: '0.75rem' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ 
                    fontWeight: 500, 
                    fontSize: '0.875rem',
                    textDecoration: task.status === 'Completed' ? 'line-through' : 'none',
                    color: task.status === 'Completed' ? 'var(--text-muted)' : 'var(--text-primary)'
                  }}>
                    {task.subject}
                  </div>
                  {task.due_date && (
                    <div style={{ fontSize: '0.75rem', color: isOverdue(task.due_date) ? 'var(--danger)' : 'var(--text-muted)' }}>
                      Due: {formatDate(task.due_date)}
                    </div>
                  )}
                </div>
                <Badge variant={getPriorityVariant(task.priority)}>{task.priority}</Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Activity Feed */}
        <Card>
          <CardHeader title="Recent Activity" />
          <div className="activity-feed" style={{ maxHeight: 320, overflow: 'auto' }}>
            {sampleActivity.map((activity, i) => (
              <div key={i} className="activity-item">
                <Avatar name={activity.user} size="sm" />
                <div className="activity-content">
                  <div className="activity-title">
                    <strong>{activity.user}</strong> {activity.action}
                  </div>
                  <div className="activity-time">{activity.time}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// ============================================================================
// PIPELINE CHART (Simple Bar Chart)
// ============================================================================

const PipelineChart = ({ data }) => {
  const maxAmount = Math.max(...data.map(d => d.total_amount || 0));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      {data.map((stage, i) => (
        <div key={i}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 500 }}>{stage.stage}</span>
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
              {stage.count} deals · {formatCurrency(stage.total_amount || 0)}
            </span>
          </div>
          <div className="progress">
            <div 
              className="progress-bar" 
              style={{ 
                width: `${maxAmount > 0 ? (stage.total_amount / maxAmount) * 100 : 0}%`,
                background: getStageColor(stage.stage)
              }} 
            />
          </div>
        </div>
      ))}
    </div>
  );
};

// ============================================================================
// REVENUE CHART (Placeholder)
// ============================================================================

const RevenueChart = () => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const data = [120000, 145000, 132000, 178000, 195000, 210000];
  const maxValue = Math.max(...data);

  return (
    <div style={{ height: 200, display: 'flex', alignItems: 'flex-end', gap: '1rem', padding: '1rem 0' }}>
      {months.map((month, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
          <div 
            style={{ 
              width: '100%', 
              height: `${(data[i] / maxValue) * 150}px`,
              background: 'linear-gradient(to top, var(--primary), var(--primary-light))',
              borderRadius: 'var(--radius-md) var(--radius-md) 0 0',
              transition: 'height 0.3s ease'
            }} 
          />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{month}</span>
        </div>
      ))}
    </div>
  );
};

// ============================================================================
// SAMPLE DATA
// ============================================================================

const samplePipelineData = [
  { stage: 'Qualification', count: 12, total_amount: 180000 },
  { stage: 'Needs Analysis', count: 8, total_amount: 320000 },
  { stage: 'Proposal', count: 6, total_amount: 450000 },
  { stage: 'Negotiation', count: 4, total_amount: 380000 },
];

const sampleLeads = [
  { first_name: 'Sarah', last_name: 'Johnson', company: 'Tech Corp', title: 'VP of Engineering', status: 'New' },
  { first_name: 'Michael', last_name: 'Chen', company: 'Innovate Inc', title: 'CTO', status: 'Working' },
  { first_name: 'Emily', last_name: 'Williams', company: 'Growth Co', title: 'Director', status: 'New' },
  { first_name: 'David', last_name: 'Brown', company: 'Scale Up', title: 'CEO', status: 'Qualified' },
  { first_name: 'Lisa', last_name: 'Anderson', company: 'Future Labs', title: 'Head of Sales', status: 'Working' },
];

const sampleOpportunities = [
  { name: 'Enterprise Deal - Tech Corp', stage: 'Negotiation', amount: 250000, probability: 75, close_date: '2026-02-15' },
  { name: 'Cloud Migration - Innovate Inc', stage: 'Proposal', amount: 180000, probability: 50, close_date: '2026-02-28' },
  { name: 'Platform License - Growth Co', stage: 'Needs Analysis', amount: 95000, probability: 25, close_date: '2026-03-15' },
  { name: 'Annual Renewal - Scale Up', stage: 'Qualification', amount: 75000, probability: 10, close_date: '2026-03-30' },
];

const sampleTasks = [
  { subject: 'Follow up with Tech Corp', due_date: '2026-01-31', priority: 'High', status: 'In Progress' },
  { subject: 'Prepare proposal for Innovate Inc', due_date: '2026-02-01', priority: 'High', status: 'Not Started' },
  { subject: 'Schedule demo with Growth Co', due_date: '2026-02-03', priority: 'Normal', status: 'Not Started' },
  { subject: 'Review contract terms', due_date: '2026-02-05', priority: 'Normal', status: 'Not Started' },
  { subject: 'Update CRM records', due_date: '2026-01-29', priority: 'Low', status: 'Completed' },
];

const sampleActivity = [
  { user: 'John Smith', action: 'closed deal with Tech Corp for $250K', time: '2 hours ago' },
  { user: 'Sarah Johnson', action: 'converted lead to opportunity', time: '3 hours ago' },
  { user: 'Mike Chen', action: 'added new contact at Innovate Inc', time: '4 hours ago' },
  { user: 'Emily Williams', action: 'completed task "Follow up call"', time: '5 hours ago' },
  { user: 'David Brown', action: 'created new campaign "Q1 Outreach"', time: '6 hours ago' },
];

// ============================================================================
// HELPERS
// ============================================================================

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value);
}

function formatDate(dateString) {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function isOverdue(dateString) {
  return new Date(dateString) < new Date();
}

function getLeadStatusVariant(status) {
  const variants = { 'New': 'info', 'Working': 'warning', 'Qualified': 'success', 'Unqualified': 'gray' };
  return variants[status] || 'gray';
}

function getPriorityVariant(priority) {
  const variants = { 'High': 'danger', 'Normal': 'warning', 'Low': 'gray' };
  return variants[priority] || 'gray';
}

function getStageColor(stage) {
  const colors = {
    'Qualification': '#6366f1',
    'Needs Analysis': '#8b5cf6',
    'Proposal': '#f59e0b',
    'Negotiation': '#10b981',
    'Closed Won': '#22c55e',
    'Closed Lost': '#ef4444',
  };
  return colors[stage] || '#6366f1';
}

export default DashboardPage;
