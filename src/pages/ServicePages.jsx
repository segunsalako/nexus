// ============================================================================
// NEXUS CRM/ERP - SERVICE PAGES
// Service module pages: Cases, Knowledge Base
// ============================================================================

import React, { useState } from 'react';
import { RecordList } from '../components/RecordList';
import { RecordDetail } from '../components/RecordDetail';
import { Icon, Badge, Avatar, Card, CardHeader, CardBody, Button, Tabs } from '../components/ui';
import { casesService } from '../services/api';
import { useQuery } from '../hooks';

// ============================================================================
// CASES PAGE
// ============================================================================

export const CasesPage = () => {
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [activeTab, setActiveTab] = useState('all');

  // Get case metrics
  const { data: metrics } = useQuery(() => casesService.getMetrics(), []);

  const columns = [
    { 
      key: 'case_number', 
      label: 'Case #', 
      sortable: true,
      render: (value, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontWeight: 600, fontFamily: 'monospace' }}>{value}</span>
          {row.is_escalated && <Badge variant="danger">Escalated</Badge>}
        </div>
      )
    },
    { 
      key: 'subject', 
      label: 'Subject',
      primary: true,
      render: (value, row) => (
        <div>
          <div style={{ fontWeight: 500 }}>{value}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{row.account_name || 'No Account'}</div>
        </div>
      )
    },
    { 
      key: 'status', 
      label: 'Status',
      render: (value) => <Badge variant={getCaseStatusVariant(value)}>{value || 'New'}</Badge>
    },
    { 
      key: 'priority', 
      label: 'Priority',
      render: (value) => <Badge variant={getPriorityVariant(value)}>{value || 'Medium'}</Badge>
    },
    { key: 'origin', label: 'Origin' },
    { 
      key: 'created_at', 
      label: 'Created',
      sortable: true,
      render: (value) => formatDate(value)
    },
  ];

  const filters = [
    { key: 'status', label: 'Status', options: ['New', 'Working', 'Escalated', 'Closed'] },
    { key: 'priority', label: 'Priority', options: ['Low', 'Medium', 'High', 'Critical'] },
    { key: 'origin', label: 'Origin', options: ['Email', 'Phone', 'Web', 'Chat'] },
  ];

  const bulkActions = [
    { label: 'Change Status', icon: 'edit', handler: async (ids) => console.log('Changing status:', ids) },
    { label: 'Escalate', icon: 'alertCircle', handler: async (ids) => console.log('Escalating:', ids) },
    { label: 'Reassign', icon: 'userCheck', handler: async (ids) => console.log('Reassigning:', ids) },
    { label: 'Close', icon: 'check', handler: async (ids) => console.log('Closing:', ids) },
  ];

  if (selectedRecord) {
    return (
      <CaseDetailPage 
        caseId={selectedRecord.id} 
        onBack={() => setSelectedRecord(null)}
        onDelete={() => setSelectedRecord(null)}
      />
    );
  }

  return (
    <div className="cases-page">
      {/* Metrics Cards */}
      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <MetricCard 
          label="Open Cases" 
          value={metrics?.data?.open_cases || 24} 
          icon="inbox" 
          color="primary"
          onClick={() => setActiveTab('open')}
        />
        <MetricCard 
          label="High Priority" 
          value={metrics?.data?.high_priority_open || 8} 
          icon="alertCircle" 
          color="danger"
          onClick={() => setActiveTab('high')}
        />
        <MetricCard 
          label="Escalated" 
          value={metrics?.data?.escalated_open || 3} 
          icon="trendingUp" 
          color="warning"
          onClick={() => setActiveTab('escalated')}
        />
        <MetricCard 
          label="Closed Today" 
          value={metrics?.data?.closed_today || 12} 
          icon="checkCircle" 
          color="success"
        />
      </div>

      {/* Quick Filters */}
      <Tabs
        tabs={[
          { key: 'all', label: 'All Cases' },
          { key: 'open', label: 'Open' },
          { key: 'my', label: 'My Cases' },
          { key: 'high', label: 'High Priority' },
          { key: 'escalated', label: 'Escalated' },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      <div style={{ marginTop: '1rem' }}>
        <RecordList
          objectType="Case"
          title="Cases"
          subtitle="Manage customer support cases"
          icon="headphones"
          service={casesService}
          columns={columns}
          filters={filters}
          bulkActions={bulkActions}
          onRecordClick={setSelectedRecord}
          defaultSort="created_at"
          defaultOrder="desc"
        />
      </div>
    </div>
  );
};

// ============================================================================
// CASE DETAIL PAGE (Custom for cases)
// ============================================================================

const CaseDetailPage = ({ caseId, onBack, onDelete }) => {
  const [activeTab, setActiveTab] = useState('details');
  const [newComment, setNewComment] = useState('');

  const { data, loading, refetch } = useQuery(
    () => casesService.get(caseId, { include: 'comments' }),
    [caseId]
  );

  const caseRecord = data?.data;

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    await casesService.addComment(caseId, newComment, false);
    setNewComment('');
    refetch();
  };

  const handleEscalate = async () => {
    // Would open escalation modal
    console.log('Escalating case');
  };

  const handleClose = async () => {
    await casesService.update(caseId, { status: 'Closed' });
    refetch();
  };

  if (loading || !caseRecord) {
    return <div>Loading...</div>;
  }

  return (
    <div className="case-detail">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Button variant="ghost" onClick={onBack}>
            <Icon name="chevronLeft" />
          </Button>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontFamily: 'monospace', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                {caseRecord.case_number}
              </span>
              <Badge variant={getCaseStatusVariant(caseRecord.status)}>{caseRecord.status}</Badge>
              <Badge variant={getPriorityVariant(caseRecord.priority)}>{caseRecord.priority}</Badge>
              {caseRecord.is_escalated && <Badge variant="danger">Escalated</Badge>}
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '0.5rem' }}>{caseRecord.subject}</h1>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              {caseRecord.account_name || 'No Account'} • {caseRecord.contact_name || 'No Contact'}
            </div>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button variant="secondary" onClick={() => {}}>
            <Icon name="edit" /> Edit
          </Button>
          {!caseRecord.is_escalated && (
            <Button variant="secondary" onClick={handleEscalate}>
              <Icon name="alertCircle" /> Escalate
            </Button>
          )}
          {caseRecord.status !== 'Closed' && (
            <Button onClick={handleClose}>
              <Icon name="check" /> Close Case
            </Button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        tabs={[
          { key: 'details', label: 'Details' },
          { key: 'comments', label: 'Comments', count: caseRecord.comments?.length || 0 },
          { key: 'activity', label: 'Activity' },
          { key: 'related', label: 'Related' },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {/* Content */}
      <div style={{ marginTop: '1.5rem' }}>
        {activeTab === 'details' && (
          <div className="grid-2" style={{ gap: '1.5rem' }}>
            <Card>
              <CardHeader title="Case Information" />
              <CardBody>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <Field label="Case Number" value={caseRecord.case_number} />
                  <Field label="Status" value={<Badge variant={getCaseStatusVariant(caseRecord.status)}>{caseRecord.status}</Badge>} />
                  <Field label="Priority" value={<Badge variant={getPriorityVariant(caseRecord.priority)}>{caseRecord.priority}</Badge>} />
                  <Field label="Origin" value={caseRecord.origin} />
                  <Field label="Type" value={caseRecord.type} />
                  <Field label="Reason" value={caseRecord.reason} />
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Description" />
              <CardBody>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {caseRecord.description || 'No description provided.'}
                </p>
              </CardBody>
            </Card>

            <Card style={{ gridColumn: 'span 2' }}>
              <CardHeader title="Timeline" />
              <CardBody>
                <Timeline 
                  events={[
                    { type: 'created', user: 'System', description: 'Case created', date: caseRecord.created_at },
                    ...(caseRecord.comments || []).map(c => ({
                      type: 'comment',
                      user: c.created_by,
                      description: c.body,
                      date: c.created_at
                    }))
                  ]} 
                />
              </CardBody>
            </Card>
          </div>
        )}

        {activeTab === 'comments' && (
          <Card>
            <CardHeader title="Case Comments" />
            <CardBody>
              {/* New Comment */}
              <div style={{ marginBottom: '1.5rem' }}>
                <textarea
                  className="form-textarea"
                  placeholder="Add a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  rows={3}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                  <Button onClick={handleAddComment} disabled={!newComment.trim()}>
                    Add Comment
                  </Button>
                </div>
              </div>

              {/* Comment List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {(caseRecord.comments || []).length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
                    No comments yet.
                  </p>
                ) : (
                  caseRecord.comments.map((comment, i) => (
                    <div key={i} style={{ 
                      padding: '1rem', 
                      background: 'var(--bg-secondary)', 
                      borderRadius: 'var(--radius-lg)',
                      borderLeft: comment.is_public ? '3px solid var(--success)' : '3px solid var(--gray-300)'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Avatar name={comment.created_by} size="sm" />
                          <span style={{ fontWeight: 500, fontSize: '0.875rem' }}>{comment.created_by}</span>
                          {comment.is_public && <Badge variant="success" size="sm">Public</Badge>}
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {formatDate(comment.created_at)}
                        </span>
                      </div>
                      <p style={{ color: 'var(--text-primary)', fontSize: '0.875rem' }}>{comment.body}</p>
                    </div>
                  ))
                )}
              </div>
            </CardBody>
          </Card>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// HELPER COMPONENTS
// ============================================================================

const MetricCard = ({ label, value, icon, color, onClick }) => (
  <div 
    className="stat-card" 
    onClick={onClick}
    style={{ cursor: onClick ? 'pointer' : 'default' }}
  >
    <div className={`stat-icon ${color}`}>
      <Icon name={icon} />
    </div>
    <div className="stat-content">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
    </div>
  </div>
);

const Field = ({ label, value }) => (
  <div>
    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>{label}</div>
    <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>{value || '—'}</div>
  </div>
);

const Timeline = ({ events }) => (
  <div style={{ position: 'relative', paddingLeft: '1.5rem' }}>
    <div style={{ 
      position: 'absolute', 
      left: '0.5rem', 
      top: 0, 
      bottom: 0, 
      width: 2, 
      background: 'var(--border-color)' 
    }} />
    {events.map((event, i) => (
      <div key={i} style={{ position: 'relative', paddingBottom: '1rem' }}>
        <div style={{
          position: 'absolute',
          left: '-1.25rem',
          width: 10,
          height: 10,
          borderRadius: '50%',
          background: event.type === 'created' ? 'var(--primary)' : 'var(--gray-400)'
        }} />
        <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{event.description}</div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {event.user} • {formatDate(event.date)}
        </div>
      </div>
    ))}
  </div>
);

// ============================================================================
// HELPERS
// ============================================================================

function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

function getCaseStatusVariant(status) {
  const variants = {
    'New': 'info',
    'Working': 'warning',
    'Escalated': 'danger',
    'Closed': 'gray',
    'Resolved': 'success',
  };
  return variants[status] || 'gray';
}

function getPriorityVariant(priority) {
  const variants = {
    'Low': 'gray',
    'Medium': 'info',
    'High': 'warning',
    'Critical': 'danger',
  };
  return variants[priority] || 'gray';
}

export default { CasesPage };
