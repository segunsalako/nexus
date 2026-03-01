// ============================================================================
// NEXUS CRM/ERP - ACTIVITY TIMELINE
// Unified activity feed showing all interactions with a record
// ============================================================================

import React, { useState } from 'react';
import { useQuery, useMutation, useToast } from '../hooks';
import { activitiesService } from '../services/api';
import { 
  Icon, Button, Card, CardHeader, CardBody, Badge, Avatar,
  Modal, Input, Select, Textarea, Tabs
} from './ui';

// ============================================================================
// ACTIVITY TIMELINE
// ============================================================================

export const ActivityTimeline = ({ 
  recordId, 
  recordType,
  showFilters = true,
  showLogActivity = true,
  maxItems = 20,
}) => {
  const toast = useToast();
  const [filter, setFilter] = useState('all');
  const [showLogModal, setShowLogModal] = useState(false);
  const [logType, setLogType] = useState('call');

  // Fetch activities
  const { data, loading, refetch } = useQuery(
    () => activitiesService.list({ 
      recordId, 
      recordType, 
      limit: maxItems 
    }),
    [recordId, recordType]
  );

  // Mock activities for demo
  const mockActivities = [
    {
      id: 1,
      type: 'email',
      subject: 'Follow-up email sent',
      description: 'Sent pricing information as discussed',
      user: { name: 'John Smith', avatar: null },
      created_at: new Date(Date.now() - 3600000).toISOString(),
      metadata: { to: 'contact@example.com', opened: true }
    },
    {
      id: 2,
      type: 'call',
      subject: 'Discovery call completed',
      description: 'Discussed requirements and timeline. Customer interested in enterprise plan.',
      user: { name: 'John Smith', avatar: null },
      created_at: new Date(Date.now() - 86400000).toISOString(),
      metadata: { duration: '32 min', outcome: 'Interested' }
    },
    {
      id: 3,
      type: 'meeting',
      subject: 'Demo scheduled',
      description: 'Product demonstration scheduled for next Tuesday',
      user: { name: 'Sarah Johnson', avatar: null },
      created_at: new Date(Date.now() - 172800000).toISOString(),
      metadata: { datetime: '2024-02-05 10:00 AM', attendees: 3 }
    },
    {
      id: 4,
      type: 'note',
      subject: 'Internal note',
      description: 'Customer mentioned competitor evaluation. Need to highlight our differentiators.',
      user: { name: 'John Smith', avatar: null },
      created_at: new Date(Date.now() - 259200000).toISOString(),
    },
    {
      id: 5,
      type: 'task',
      subject: 'Prepare proposal',
      description: 'Create custom proposal based on discovery call requirements',
      user: { name: 'John Smith', avatar: null },
      created_at: new Date(Date.now() - 345600000).toISOString(),
      metadata: { status: 'Completed', due_date: '2024-01-28' }
    },
    {
      id: 6,
      type: 'field_change',
      subject: 'Stage changed to Proposal',
      description: 'Stage changed from Needs Analysis to Proposal',
      user: { name: 'System', avatar: null },
      created_at: new Date(Date.now() - 432000000).toISOString(),
      metadata: { field: 'stage', old_value: 'Needs Analysis', new_value: 'Proposal' }
    },
    {
      id: 7,
      type: 'file',
      subject: 'Proposal document uploaded',
      description: 'Proposal_AcmeCorp_v1.pdf',
      user: { name: 'John Smith', avatar: null },
      created_at: new Date(Date.now() - 518400000).toISOString(),
      metadata: { file_name: 'Proposal_AcmeCorp_v1.pdf', file_size: '2.4 MB' }
    },
  ];

  const activities = data?.data || mockActivities;

  // Filter activities
  const filteredActivities = activities.filter(a => {
    if (filter === 'all') return true;
    return a.type === filter;
  });

  // Log activity mutation
  const logActivity = useMutation(
    (data) => activitiesService.create({ ...data, recordId, recordType }),
    {
      onSuccess: () => {
        toast.success('Activity logged');
        setShowLogModal(false);
        refetch();
      },
      onError: (err) => toast.error(err.message),
    }
  );

  const activityFilters = [
    { value: 'all', label: 'All', icon: 'list' },
    { value: 'email', label: 'Emails', icon: 'mail' },
    { value: 'call', label: 'Calls', icon: 'phone' },
    { value: 'meeting', label: 'Meetings', icon: 'calendar' },
    { value: 'task', label: 'Tasks', icon: 'check' },
    { value: 'note', label: 'Notes', icon: 'fileText' },
  ];

  return (
    <div>
      {/* Header */}
      {(showFilters || showLogActivity) && (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '1rem',
        }}>
          {showFilters && (
            <div style={{ display: 'flex', gap: '0.25rem' }}>
              {activityFilters.map(f => (
                <Button
                  key={f.value}
                  variant={filter === f.value ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setFilter(f.value)}
                >
                  <Icon name={f.icon} size={14} />
                  {f.label}
                </Button>
              ))}
            </div>
          )}
          {showLogActivity && (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Button size="sm" variant="secondary" onClick={() => { setLogType('call'); setShowLogModal(true); }}>
                <Icon name="phone" size={14} /> Log Call
              </Button>
              <Button size="sm" variant="secondary" onClick={() => { setLogType('email'); setShowLogModal(true); }}>
                <Icon name="mail" size={14} /> Log Email
              </Button>
              <Button size="sm" variant="secondary" onClick={() => { setLogType('note'); setShowLogModal(true); }}>
                <Icon name="fileText" size={14} /> Add Note
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Timeline */}
      <div style={{ position: 'relative', paddingLeft: 32 }}>
        {/* Timeline line */}
        <div style={{
          position: 'absolute',
          left: 11,
          top: 0,
          bottom: 0,
          width: 2,
          background: 'var(--border-color)',
        }} />

        {/* Activity items */}
        {filteredActivities.map((activity, i) => (
          <TimelineItem 
            key={activity.id} 
            activity={activity}
            isLast={i === filteredActivities.length - 1}
          />
        ))}

        {/* Empty state */}
        {filteredActivities.length === 0 && (
          <div style={{ 
            padding: '2rem', 
            textAlign: 'center', 
            color: 'var(--text-muted)',
            marginLeft: -32,
          }}>
            <Icon name="activity" size={32} style={{ opacity: 0.3, marginBottom: '0.5rem' }} />
            <p>No activities found</p>
          </div>
        )}
      </div>

      {/* Log Activity Modal */}
      <Modal
        isOpen={showLogModal}
        onClose={() => setShowLogModal(false)}
        title={`Log ${logType.charAt(0).toUpperCase() + logType.slice(1)}`}
      >
        <LogActivityForm
          type={logType}
          onSubmit={(data) => logActivity.mutate(data)}
          onCancel={() => setShowLogModal(false)}
          loading={logActivity.loading}
        />
      </Modal>
    </div>
  );
};

// ============================================================================
// TIMELINE ITEM
// ============================================================================

const TimelineItem = ({ activity, isLast }) => {
  const [expanded, setExpanded] = useState(false);
  const { icon, color, bgColor } = getActivityStyle(activity.type);

  return (
    <div style={{ 
      position: 'relative',
      paddingBottom: isLast ? 0 : '1.5rem',
    }}>
      {/* Icon */}
      <div style={{
        position: 'absolute',
        left: -32,
        width: 24,
        height: 24,
        borderRadius: '50%',
        background: bgColor,
        color: color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '3px solid var(--bg-primary)',
      }}>
        <Icon name={icon} size={12} />
      </div>

      {/* Content */}
      <div style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        padding: '0.75rem 1rem',
      }}>
        {/* Header */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'flex-start',
          marginBottom: activity.description ? '0.5rem' : 0,
        }}>
          <div>
            <div style={{ fontWeight: 500, marginBottom: '0.125rem' }}>
              {activity.subject}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Avatar name={activity.user?.name || 'System'} size="xs" />
              <span>{activity.user?.name || 'System'}</span>
              <span>•</span>
              <span>{formatTimeAgo(activity.created_at)}</span>
            </div>
          </div>
          <Badge variant="gray" style={{ fontSize: '0.6875rem' }}>
            {activity.type}
          </Badge>
        </div>

        {/* Description */}
        {activity.description && (
          <div style={{ 
            fontSize: '0.875rem', 
            color: 'var(--text-secondary)',
            lineHeight: 1.5,
          }}>
            {expanded || activity.description.length <= 150 
              ? activity.description 
              : `${activity.description.slice(0, 150)}...`}
            {activity.description.length > 150 && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setExpanded(!expanded)}
                style={{ marginLeft: '0.25rem' }}
              >
                {expanded ? 'Show less' : 'Show more'}
              </Button>
            )}
          </div>
        )}

        {/* Metadata */}
        {activity.metadata && (
          <ActivityMetadata type={activity.type} metadata={activity.metadata} />
        )}
      </div>
    </div>
  );
};

// ============================================================================
// ACTIVITY METADATA
// ============================================================================

const ActivityMetadata = ({ type, metadata }) => {
  if (!metadata) return null;

  const renderMetadata = () => {
    switch (type) {
      case 'email':
        return (
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', marginTop: '0.5rem' }}>
            <span>To: {metadata.to}</span>
            {metadata.opened && (
              <Badge variant="success" style={{ fontSize: '0.6875rem' }}>
                <Icon name="eye" size={10} /> Opened
              </Badge>
            )}
          </div>
        );

      case 'call':
        return (
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', marginTop: '0.5rem' }}>
            <span>Duration: {metadata.duration}</span>
            <Badge variant="info" style={{ fontSize: '0.6875rem' }}>{metadata.outcome}</Badge>
          </div>
        );

      case 'meeting':
        return (
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', marginTop: '0.5rem' }}>
            <span>{metadata.datetime}</span>
            <span>{metadata.attendees} attendees</span>
          </div>
        );

      case 'task':
        return (
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', marginTop: '0.5rem' }}>
            <Badge 
              variant={metadata.status === 'Completed' ? 'success' : 'warning'} 
              style={{ fontSize: '0.6875rem' }}
            >
              {metadata.status}
            </Badge>
            <span>Due: {metadata.due_date}</span>
          </div>
        );

      case 'field_change':
        return (
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem', 
            fontSize: '0.75rem', 
            marginTop: '0.5rem' 
          }}>
            <Badge variant="gray">{metadata.old_value}</Badge>
            <Icon name="arrowRight" size={12} />
            <Badge variant="primary">{metadata.new_value}</Badge>
          </div>
        );

      case 'file':
        return (
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.75rem', 
            fontSize: '0.75rem', 
            marginTop: '0.5rem',
            padding: '0.5rem',
            background: 'var(--bg-primary)',
            borderRadius: 'var(--radius-md)',
          }}>
            <Icon name="file" size={16} />
            <span>{metadata.file_name}</span>
            <span style={{ color: 'var(--text-muted)' }}>{metadata.file_size}</span>
            <Button variant="ghost" size="sm"><Icon name="download" size={12} /></Button>
          </div>
        );

      default:
        return null;
    }
  };

  return renderMetadata();
};

// ============================================================================
// LOG ACTIVITY FORM
// ============================================================================

const LogActivityForm = ({ type, onSubmit, onCancel, loading }) => {
  const [values, setValues] = useState({
    subject: '',
    description: '',
    outcome: '',
    duration: '',
    date: new Date().toISOString().split('T')[0],
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ type, ...values });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Input
        label="Subject *"
        value={values.subject}
        onChange={(e) => setValues({ ...values, subject: e.target.value })}
        placeholder={type === 'call' ? 'Call with customer' : type === 'email' ? 'Email subject' : 'Note title'}
        required
      />

      {type === 'call' && (
        <div className="grid-2" style={{ gap: '1rem', marginTop: '1rem' }}>
          <Select
            label="Outcome"
            value={values.outcome}
            onChange={(e) => setValues({ ...values, outcome: e.target.value })}
            options={[
              { value: '', label: 'Select outcome...' },
              { value: 'Interested', label: 'Interested' },
              { value: 'Callback', label: 'Callback Requested' },
              { value: 'Not Interested', label: 'Not Interested' },
              { value: 'No Answer', label: 'No Answer' },
              { value: 'Left Voicemail', label: 'Left Voicemail' },
            ]}
          />
          <Input
            label="Duration"
            value={values.duration}
            onChange={(e) => setValues({ ...values, duration: e.target.value })}
            placeholder="e.g., 15 min"
          />
        </div>
      )}

      <div style={{ marginTop: '1rem' }}>
        <Textarea
          label="Description"
          value={values.description}
          onChange={(e) => setValues({ ...values, description: e.target.value })}
          placeholder="Add details..."
          rows={4}
        />
      </div>

      <Input
        label="Date"
        type="date"
        value={values.date}
        onChange={(e) => setValues({ ...values, date: e.target.value })}
        style={{ marginTop: '1rem' }}
      />

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>
          <Icon name="check" size={14} /> Save Activity
        </Button>
      </div>
    </form>
  );
};

// ============================================================================
// COMPACT ACTIVITY FEED (for sidebar/widgets)
// ============================================================================

export const CompactActivityFeed = ({ recordId, recordType, limit = 5 }) => {
  const { data, loading } = useQuery(
    () => activitiesService.list({ recordId, recordType, limit }),
    [recordId, recordType]
  );

  const activities = data?.data || [
    { id: 1, type: 'email', subject: 'Follow-up sent', created_at: new Date().toISOString() },
    { id: 2, type: 'call', subject: 'Discovery call', created_at: new Date(Date.now() - 86400000).toISOString() },
    { id: 3, type: 'note', subject: 'Internal note added', created_at: new Date(Date.now() - 172800000).toISOString() },
  ];

  if (loading) {
    return <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div>;
  }

  return (
    <div>
      {activities.slice(0, limit).map((activity, i) => {
        const { icon, color } = getActivityStyle(activity.type);
        return (
          <div
            key={activity.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.5rem 0',
              borderBottom: i < activities.length - 1 ? '1px solid var(--border-color)' : 'none',
            }}
          >
            <Icon name={icon} size={14} style={{ color }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ 
                fontSize: '0.8125rem', 
                whiteSpace: 'nowrap', 
                overflow: 'hidden', 
                textOverflow: 'ellipsis' 
              }}>
                {activity.subject}
              </div>
            </div>
            <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
              {formatTimeAgo(activity.created_at)}
            </span>
          </div>
        );
      })}
    </div>
  );
};

// ============================================================================
// HELPERS
// ============================================================================

function getActivityStyle(type) {
  const styles = {
    email: { icon: 'mail', color: '#3b82f6', bgColor: '#3b82f620' },
    call: { icon: 'phone', color: '#10b981', bgColor: '#10b98120' },
    meeting: { icon: 'calendar', color: '#8b5cf6', bgColor: '#8b5cf620' },
    task: { icon: 'check', color: '#f59e0b', bgColor: '#f59e0b20' },
    note: { icon: 'fileText', color: '#6b7280', bgColor: '#6b728020' },
    field_change: { icon: 'edit', color: '#14b8a6', bgColor: '#14b8a620' },
    file: { icon: 'paperclip', color: '#ec4899', bgColor: '#ec489920' },
    system: { icon: 'settings', color: '#6b7280', bgColor: '#6b728020' },
  };
  return styles[type] || styles.system;
}

function formatTimeAgo(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now - date;

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

export default ActivityTimeline;
