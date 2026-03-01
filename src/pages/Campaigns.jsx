// ============================================================================
// NEXUS CRM/ERP - CAMPAIGNS PAGE
// Marketing campaign management
// ============================================================================

import React, { useState } from 'react';
import { useQuery, useModal, useToast, useMutation } from '../hooks';
import { campaignsService } from '../services/api';
import { 
  Icon, Button, Card, CardHeader, CardBody, Badge, Avatar,
  Spinner, EmptyState, Modal, Input, Select, Textarea, Tabs
} from '../components/ui';
import { BarChart, LineChart, PieChart, FunnelChart } from '../components/charts';

const CampaignsPage = () => {
  const toast = useToast();
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const createModal = useModal();

  const { data, loading, refetch } = useQuery(() => campaignsService.list({ limit: 50 }), []);
  const campaigns = data?.data || [];

  // Filter campaigns
  const filteredCampaigns = campaigns.filter(c => {
    if (activeTab === 'all') return true;
    if (activeTab === 'active') return c.is_active;
    if (activeTab === 'completed') return c.status === 'Completed';
    return c.type === activeTab;
  });

  const statusCounts = {
    active: campaigns.filter(c => c.is_active).length,
    completed: campaigns.filter(c => c.status === 'Completed').length,
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1><Icon name="megaphone" /> Campaigns</h1>
          <p>Manage marketing campaigns and track performance</p>
        </div>
        <Button onClick={() => createModal.open()}>
          <Icon name="plus" /> New Campaign
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid-4" style={{ gap: '1rem', marginBottom: '1.5rem' }}>
        <StatCard
          label="Active Campaigns"
          value={statusCounts.active}
          icon="play"
          color="var(--success)"
        />
        <StatCard
          label="Total Leads"
          value={campaigns.reduce((sum, c) => sum + (c.num_leads || 0), 0)}
          icon="target"
          color="var(--primary)"
        />
        <StatCard
          label="Total Responses"
          value={campaigns.reduce((sum, c) => sum + (c.num_responses || 0), 0)}
          icon="messageSquare"
          color="var(--info)"
        />
        <StatCard
          label="Budget Spent"
          value={formatCurrency(campaigns.reduce((sum, c) => sum + (c.actual_cost || 0), 0))}
          icon="dollarSign"
          color="var(--warning)"
        />
      </div>

      {/* Tabs */}
      <Tabs
        tabs={[
          { key: 'all', label: 'All Campaigns', count: campaigns.length },
          { key: 'active', label: 'Active', count: statusCounts.active },
          { key: 'completed', label: 'Completed', count: statusCounts.completed },
          { key: 'Email', label: 'Email' },
          { key: 'Webinar', label: 'Webinar' },
          { key: 'Advertisement', label: 'Ads' },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
          <Spinner />
        </div>
      ) : filteredCampaigns.length === 0 ? (
        <EmptyState
          icon="megaphone"
          title="No campaigns found"
          description="Create your first marketing campaign"
          action={
            <Button onClick={() => createModal.open()}>
              <Icon name="plus" /> Create Campaign
            </Button>
          }
        />
      ) : (
        <div className="grid-3" style={{ gap: '1rem', marginTop: '1rem' }}>
          {filteredCampaigns.map((campaign) => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              onClick={() => setSelectedCampaign(campaign)}
            />
          ))}
        </div>
      )}

      {/* Campaign Detail Modal */}
      <Modal
        isOpen={!!selectedCampaign}
        onClose={() => setSelectedCampaign(null)}
        title={selectedCampaign?.name}
        size="xl"
      >
        {selectedCampaign && (
          <CampaignDetail
            campaign={selectedCampaign}
            onClose={() => setSelectedCampaign(null)}
            onUpdate={() => {
              refetch();
              setSelectedCampaign(null);
            }}
          />
        )}
      </Modal>

      {/* Create Campaign Modal */}
      <Modal
        isOpen={createModal.isOpen}
        onClose={createModal.close}
        title="New Campaign"
        size="lg"
      >
        <CampaignForm
          onSave={async (data) => {
            await campaignsService.create(data);
            toast.success('Campaign created');
            createModal.close();
            refetch();
          }}
          onCancel={createModal.close}
        />
      </Modal>
    </div>
  );
};

// ============================================================================
// STAT CARD
// ============================================================================

const StatCard = ({ label, value, icon, color }) => (
  <Card>
    <CardBody style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
      <div style={{
        width: 48,
        height: 48,
        borderRadius: 'var(--radius-lg)',
        background: `${color}20`,
        color: color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <Icon name={icon} size={24} />
      </div>
      <div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{label}</div>
        <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{value}</div>
      </div>
    </CardBody>
  </Card>
);

// ============================================================================
// CAMPAIGN CARD
// ============================================================================

const CampaignCard = ({ campaign, onClick }) => {
  const progress = campaign.budgeted_cost 
    ? Math.min(100, (campaign.actual_cost / campaign.budgeted_cost) * 100)
    : 0;

  return (
    <Card style={{ cursor: 'pointer' }} onClick={onClick}>
      <CardBody>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div style={{
            width: 40,
            height: 40,
            borderRadius: 'var(--radius-lg)',
            background: getCampaignTypeColor(campaign.type) + '20',
            color: getCampaignTypeColor(campaign.type),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Icon name={getCampaignTypeIcon(campaign.type)} />
          </div>
          <Badge variant={campaign.is_active ? 'success' : 'gray'}>
            {campaign.is_active ? 'Active' : campaign.status}
          </Badge>
        </div>

        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.25rem' }}>
          {campaign.name}
        </h3>
        <Badge variant="gray" style={{ fontSize: '0.6875rem' }}>{campaign.type}</Badge>

        {/* Dates */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          fontSize: '0.75rem',
          color: 'var(--text-muted)',
          marginTop: '1rem',
        }}>
          <span>{campaign.start_date ? new Date(campaign.start_date).toLocaleDateString() : 'No start date'}</span>
          <span>→</span>
          <span>{campaign.end_date ? new Date(campaign.end_date).toLocaleDateString() : 'No end date'}</span>
        </div>

        {/* Budget Progress */}
        {campaign.budgeted_cost > 0 && (
          <div style={{ marginTop: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
              <span>Budget</span>
              <span>{formatCurrency(campaign.actual_cost || 0)} / {formatCurrency(campaign.budgeted_cost)}</span>
            </div>
            <div className="progress" style={{ height: 6 }}>
              <div 
                className="progress-bar" 
                style={{ 
                  width: `${progress}%`,
                  background: progress > 90 ? 'var(--danger)' : progress > 75 ? 'var(--warning)' : 'var(--primary)'
                }} 
              />
            </div>
          </div>
        )}

        {/* Metrics */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(3, 1fr)', 
          gap: '0.5rem',
          marginTop: '1rem',
          padding: '0.75rem',
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-md)',
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1rem', fontWeight: 600 }}>{campaign.num_sent || 0}</div>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Sent</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1rem', fontWeight: 600 }}>{campaign.num_responses || 0}</div>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Responses</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1rem', fontWeight: 600 }}>{campaign.num_converted || 0}</div>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Converted</div>
          </div>
        </div>
      </CardBody>
    </Card>
  );
};

// ============================================================================
// CAMPAIGN DETAIL
// ============================================================================

const CampaignDetail = ({ campaign, onClose, onUpdate }) => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('overview');

  const toggleActive = useMutation(
    () => campaignsService.update(campaign.id, { is_active: !campaign.is_active }),
    {
      onSuccess: () => {
        toast.success(campaign.is_active ? 'Campaign paused' : 'Campaign activated');
        onUpdate();
      }
    }
  );

  // Mock performance data
  const performanceData = [
    { label: 'Week 1', sent: 1000, opened: 450, clicked: 120, converted: 15 },
    { label: 'Week 2', sent: 1200, opened: 580, clicked: 160, converted: 22 },
    { label: 'Week 3', sent: 800, opened: 400, clicked: 95, converted: 12 },
    { label: 'Week 4', sent: 1500, opened: 720, clicked: 200, converted: 28 },
  ];

  const funnelData = [
    { label: 'Sent', value: campaign.num_sent || 4500 },
    { label: 'Delivered', value: Math.round((campaign.num_sent || 4500) * 0.98) },
    { label: 'Opened', value: campaign.num_opened || 2150 },
    { label: 'Clicked', value: campaign.num_clicked || 575 },
    { label: 'Converted', value: campaign.num_converted || 77 },
  ];

  return (
    <div>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'flex-start',
        marginBottom: '1.5rem',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <Badge variant="gray">{campaign.type}</Badge>
            <Badge variant={campaign.is_active ? 'success' : 'gray'}>
              {campaign.is_active ? 'Active' : campaign.status}
            </Badge>
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            {campaign.start_date && new Date(campaign.start_date).toLocaleDateString()} - 
            {campaign.end_date ? new Date(campaign.end_date).toLocaleDateString() : 'Ongoing'}
          </div>
        </div>
        <Button 
          variant={campaign.is_active ? 'secondary' : 'primary'}
          onClick={() => toggleActive.mutate()}
        >
          <Icon name={campaign.is_active ? 'pause' : 'play'} />
          {campaign.is_active ? 'Pause' : 'Activate'}
        </Button>
      </div>

      {/* Tabs */}
      <Tabs
        tabs={[
          { key: 'overview', label: 'Overview' },
          { key: 'performance', label: 'Performance' },
          { key: 'members', label: 'Members' },
          { key: 'influenced', label: 'Influenced' },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      <div style={{ marginTop: '1rem' }}>
        {activeTab === 'overview' && (
          <>
            {/* Key Metrics */}
            <div className="grid-4" style={{ gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{campaign.num_sent || 0}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Sent</div>
              </div>
              <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>
                  {campaign.num_sent ? ((campaign.num_opened || 0) / campaign.num_sent * 100).toFixed(1) : 0}%
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Open Rate</div>
              </div>
              <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>
                  {campaign.num_sent ? ((campaign.num_clicked || 0) / campaign.num_sent * 100).toFixed(1) : 0}%
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Click Rate</div>
              </div>
              <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--success)' }}>
                  {campaign.num_converted || 0}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Converted</div>
              </div>
            </div>

            {/* Funnel & Details */}
            <div className="grid-2" style={{ gap: '1.5rem' }}>
              <div>
                <h4 style={{ marginBottom: '1rem' }}>Conversion Funnel</h4>
                <FunnelChart data={funnelData} height={250} />
              </div>
              <div>
                <h4 style={{ marginBottom: '1rem' }}>Campaign Details</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Budget</label>
                    <div>{formatCurrency(campaign.budgeted_cost)}</div>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Actual Cost</label>
                    <div>{formatCurrency(campaign.actual_cost)}</div>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Expected Revenue</label>
                    <div>{formatCurrency(campaign.expected_revenue)}</div>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ROI</label>
                    <div style={{ color: 'var(--success)', fontWeight: 600 }}>
                      {campaign.actual_cost && campaign.expected_revenue 
                        ? (((campaign.expected_revenue - campaign.actual_cost) / campaign.actual_cost) * 100).toFixed(0) 
                        : 0}%
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            {campaign.description && (
              <div style={{ marginTop: '1.5rem' }}>
                <h4 style={{ marginBottom: '0.5rem' }}>Description</h4>
                <p style={{ color: 'var(--text-secondary)' }}>{campaign.description}</p>
              </div>
            )}
          </>
        )}

        {activeTab === 'performance' && (
          <div>
            <h4 style={{ marginBottom: '1rem' }}>Weekly Performance</h4>
            <LineChart
              data={performanceData}
              xKey="label"
              series={[
                { key: 'sent', name: 'Sent', color: '#6366f1' },
                { key: 'opened', name: 'Opened', color: '#10b981' },
                { key: 'clicked', name: 'Clicked', color: '#f59e0b' },
              ]}
              height={300}
              showArea
            />
          </div>
        )}

        {activeTab === 'members' && (
          <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '3rem' }}>
            <Icon name="users" size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p>Campaign members will appear here</p>
          </div>
        )}

        {activeTab === 'influenced' && (
          <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '3rem' }}>
            <Icon name="briefcase" size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p>Influenced opportunities will appear here</p>
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'flex-end',
        marginTop: '1.5rem',
        paddingTop: '1rem',
        borderTop: '1px solid var(--border-color)',
        gap: '0.5rem',
      }}>
        <Button variant="secondary" onClick={onClose}>Close</Button>
        <Button>
          <Icon name="edit" size={14} /> Edit Campaign
        </Button>
      </div>
    </div>
  );
};

// ============================================================================
// CAMPAIGN FORM
// ============================================================================

const CampaignForm = ({ campaign, onSave, onCancel }) => {
  const [values, setValues] = useState({
    name: campaign?.name || '',
    type: campaign?.type || 'Email',
    status: campaign?.status || 'Planned',
    start_date: campaign?.start_date || '',
    end_date: campaign?.end_date || '',
    budgeted_cost: campaign?.budgeted_cost || '',
    expected_revenue: campaign?.expected_revenue || '',
    description: campaign?.description || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(values);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Input
        label="Campaign Name *"
        value={values.name}
        onChange={(e) => setValues({ ...values, name: e.target.value })}
        required
      />
      
      <div className="grid-2" style={{ gap: '1rem', marginTop: '1rem' }}>
        <Select
          label="Type"
          value={values.type}
          onChange={(e) => setValues({ ...values, type: e.target.value })}
          options={[
            'Email',
            'Webinar',
            'Conference',
            'Trade Show',
            'Advertisement',
            'Direct Mail',
            'Public Relations',
            'Partners',
            'Referral Program',
            'Other',
          ]}
        />
        <Select
          label="Status"
          value={values.status}
          onChange={(e) => setValues({ ...values, status: e.target.value })}
          options={['Planned', 'In Progress', 'Completed', 'Aborted']}
        />
        <Input
          label="Start Date"
          type="date"
          value={values.start_date}
          onChange={(e) => setValues({ ...values, start_date: e.target.value })}
        />
        <Input
          label="End Date"
          type="date"
          value={values.end_date}
          onChange={(e) => setValues({ ...values, end_date: e.target.value })}
        />
        <Input
          label="Budgeted Cost"
          type="number"
          step="0.01"
          value={values.budgeted_cost}
          onChange={(e) => setValues({ ...values, budgeted_cost: parseFloat(e.target.value) || '' })}
        />
        <Input
          label="Expected Revenue"
          type="number"
          step="0.01"
          value={values.expected_revenue}
          onChange={(e) => setValues({ ...values, expected_revenue: parseFloat(e.target.value) || '' })}
        />
      </div>

      <div style={{ marginTop: '1rem' }}>
        <Textarea
          label="Description"
          value={values.description}
          onChange={(e) => setValues({ ...values, description: e.target.value })}
          rows={3}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={saving}>
          {campaign ? 'Update Campaign' : 'Create Campaign'}
        </Button>
      </div>
    </form>
  );
};

// ============================================================================
// HELPERS
// ============================================================================

function formatCurrency(value) {
  if (value === null || value === undefined || value === '') return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

function getCampaignTypeIcon(type) {
  const icons = {
    'Email': 'mail',
    'Webinar': 'video',
    'Conference': 'users',
    'Trade Show': 'building',
    'Advertisement': 'tv',
    'Direct Mail': 'send',
    'Public Relations': 'mic',
    'Partners': 'link',
    'Referral Program': 'userPlus',
    'Other': 'megaphone',
  };
  return icons[type] || 'megaphone';
}

function getCampaignTypeColor(type) {
  const colors = {
    'Email': '#6366f1',
    'Webinar': '#8b5cf6',
    'Conference': '#ec4899',
    'Trade Show': '#f59e0b',
    'Advertisement': '#10b981',
    'Direct Mail': '#3b82f6',
  };
  return colors[type] || '#6b7280';
}

export default CampaignsPage;
