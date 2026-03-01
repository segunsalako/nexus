// ============================================================================
// NEXUS CRM/ERP - RECORD DETAIL PAGE
// Universal detail view component for any object type
// ============================================================================

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useModal, useToast } from '../hooks';
import {
  Icon, Button, Modal, Badge, Avatar, Tabs, Card, CardHeader, CardBody,
  Dropdown, DropdownItem, Spinner, EmptyState, Input, Select, Textarea
} from './ui';

// ============================================================================
// RECORD DETAIL PAGE
// ============================================================================

export const RecordDetail = ({ 
  objectType, 
  recordId, 
  onBack, 
  onEdit, 
  onDelete,
  service,
  config 
}) => {
  const toast = useToast();
  const editModal = useModal();
  const deleteModal = useModal();
  const [activeTab, setActiveTab] = useState('details');

  // Fetch record data
  const { data, loading, error, refetch } = useQuery(
    () => service.get(recordId, { include: config?.includes?.join(',') }),
    [recordId]
  );

  const record = data?.data;

  // Delete mutation
  const deleteMutation = useMutation(
    () => service.delete(recordId),
    {
      onSuccess: () => {
        toast.success(`${objectType} deleted successfully`);
        onDelete?.();
      },
      onError: (err) => toast.error(err.message)
    }
  );

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
        <Spinner size={32} />
      </div>
    );
  }

  if (error || !record) {
    return (
      <EmptyState
        icon="alertCircle"
        title="Record not found"
        description={error?.message || "The record you're looking for doesn't exist."}
        action={<Button onClick={onBack}>Go Back</Button>}
      />
    );
  }

  const displayName = record.name || 
    `${record.first_name || ''} ${record.last_name || ''}`.trim() ||
    record.subject ||
    record.case_number ||
    `${objectType} Record`;

  return (
    <div className="record-detail">
      {/* Header */}
      <div className="record-header" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {onBack && (
            <Button variant="ghost" onClick={onBack}>
              <Icon name="chevronLeft" />
            </Button>
          )}
          <Avatar name={displayName} size="lg" />
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{displayName}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
              <Badge variant="gray">{objectType}</Badge>
              {record.status && <Badge variant={getStatusVariant(record.status)}>{record.status}</Badge>}
              {record.stage && <Badge variant={getStageVariant(record.stage)}>{record.stage}</Badge>}
            </div>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button variant="secondary" onClick={() => editModal.open(record)}>
            <Icon name="edit" /> Edit
          </Button>
          <Dropdown
            trigger={
              <Button variant="ghost">
                <Icon name="moreVertical" />
              </Button>
            }
          >
            <DropdownItem icon="copy" onClick={() => toast.info('Clone feature coming soon')}>
              Clone
            </DropdownItem>
            <DropdownItem icon="download" onClick={() => toast.info('Export feature coming soon')}>
              Export
            </DropdownItem>
            <DropdownItem icon="trash" danger onClick={() => deleteModal.open()}>
              Delete
            </DropdownItem>
          </Dropdown>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        tabs={[
          { key: 'details', label: 'Details' },
          { key: 'activity', label: 'Activity' },
          { key: 'related', label: 'Related' },
          ...(config?.extraTabs || [])
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {/* Tab Content */}
      <div style={{ marginTop: '1.5rem' }}>
        {activeTab === 'details' && (
          <DetailsTab record={record} config={config} />
        )}
        {activeTab === 'activity' && (
          <ActivityTab objectType={objectType} recordId={recordId} />
        )}
        {activeTab === 'related' && (
          <RelatedTab record={record} config={config} />
        )}
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={editModal.isOpen}
        onClose={editModal.close}
        title={`Edit ${objectType}`}
        size="lg"
      >
        <RecordForm
          objectType={objectType}
          record={editModal.data}
          onSave={async (data) => {
            await service.update(recordId, data);
            toast.success('Record updated');
            editModal.close();
            refetch();
          }}
          onCancel={editModal.close}
        />
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        title="Delete Record"
        footer={
          <>
            <Button variant="secondary" onClick={deleteModal.close}>Cancel</Button>
            <Button variant="danger" loading={deleteMutation.loading} onClick={() => deleteMutation.mutate()}>
              Delete
            </Button>
          </>
        }
      >
        <p>Are you sure you want to delete this {objectType.toLowerCase()}? This action cannot be undone.</p>
      </Modal>
    </div>
  );
};

// ============================================================================
// DETAILS TAB
// ============================================================================

const DetailsTab = ({ record, config }) => {
  const sections = config?.sections || [
    { title: 'Information', fields: Object.keys(record).filter(k => !k.startsWith('_') && k !== 'id') }
  ];

  return (
    <div className="grid-2" style={{ gap: '1.5rem' }}>
      {sections.map((section, i) => (
        <Card key={i}>
          <CardHeader title={section.title} />
          <CardBody>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              {section.fields.map((field, j) => {
                const fieldName = typeof field === 'string' ? field : field.name;
                const fieldLabel = typeof field === 'string' 
                  ? fieldName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
                  : field.label;
                const value = record[fieldName];

                return (
                  <div key={j}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                      {fieldLabel}
                    </div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                      {formatValue(value, field.type)}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>
      ))}
    </div>
  );
};

// ============================================================================
// ACTIVITY TAB
// ============================================================================

const ActivityTab = ({ objectType, recordId }) => {
  const { data, loading } = useQuery(
    () => fetch(`/api/${objectType.toLowerCase()}s/${recordId}/activities`).then(r => r.json()),
    [objectType, recordId]
  );

  if (loading) return <Spinner />;

  const activities = data?.data || [];

  if (activities.length === 0) {
    return (
      <EmptyState
        icon="activity"
        title="No activities yet"
        description="Activities will appear here as they happen."
      />
    );
  }

  return (
    <Card>
      <div className="activity-feed">
        {activities.map((activity, i) => (
          <div key={i} className="activity-item">
            <Avatar name={activity.user_name || 'System'} size="sm" />
            <div className="activity-content">
              <div className="activity-title">{activity.description || activity.title}</div>
              <div className="activity-time">{formatDate(activity.created_at)}</div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

// ============================================================================
// RELATED TAB
// ============================================================================

const RelatedTab = ({ record, config }) => {
  const relatedLists = config?.relatedLists || [];

  if (relatedLists.length === 0) {
    return (
      <EmptyState
        icon="link"
        title="No related records"
        description="Related records will appear here."
      />
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {relatedLists.map((list, i) => (
        <RelatedList key={i} config={list} parentRecord={record} />
      ))}
    </div>
  );
};

const RelatedList = ({ config, parentRecord }) => {
  const items = parentRecord[config.field] || [];

  return (
    <Card>
      <CardHeader title={config.title}>
        <Button size="sm" variant="ghost">
          <Icon name="plus" /> Add
        </Button>
      </CardHeader>
      {items.length === 0 ? (
        <CardBody>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No {config.title.toLowerCase()} found.</p>
        </CardBody>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                {config.columns.map((col, i) => (
                  <th key={i}>{col.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.slice(0, 5).map((item, i) => (
                <tr key={i}>
                  {config.columns.map((col, j) => (
                    <td key={j}>{item[col.key]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {items.length > 5 && (
        <CardBody style={{ borderTop: '1px solid var(--border-color)', padding: '0.75rem' }}>
          <a href="#" style={{ fontSize: '0.875rem' }}>View all {items.length} records</a>
        </CardBody>
      )}
    </Card>
  );
};

// ============================================================================
// RECORD FORM
// ============================================================================

const RecordForm = ({ objectType, record, onSave, onCancel }) => {
  const [values, setValues] = useState(record || {});
  const [saving, setSaving] = useState(false);

  const handleChange = (field, value) => {
    setValues(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(values);
    } finally {
      setSaving(false);
    }
  };

  // Get fields based on object type
  const fields = getFormFields(objectType);

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        {fields.map((field, i) => (
          <div key={i} style={field.fullWidth ? { gridColumn: 'span 2' } : {}}>
            {field.type === 'select' ? (
              <Select
                label={field.label}
                value={values[field.name] || ''}
                onChange={(e) => handleChange(field.name, e.target.value)}
                options={field.options}
                placeholder={`Select ${field.label}`}
              />
            ) : field.type === 'textarea' ? (
              <Textarea
                label={field.label}
                value={values[field.name] || ''}
                onChange={(e) => handleChange(field.name, e.target.value)}
                rows={4}
              />
            ) : (
              <Input
                label={field.label}
                type={field.type || 'text'}
                value={values[field.name] || ''}
                onChange={(e) => handleChange(field.name, e.target.value)}
              />
            )}
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={saving}>Save</Button>
      </div>
    </form>
  );
};

// ============================================================================
// HELPERS
// ============================================================================

function formatValue(value, type) {
  if (value === null || value === undefined) return '—';
  
  switch (type) {
    case 'currency':
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
    case 'date':
      return new Date(value).toLocaleDateString();
    case 'datetime':
      return new Date(value).toLocaleString();
    case 'boolean':
      return value ? 'Yes' : 'No';
    case 'percent':
      return `${value}%`;
    default:
      return String(value);
  }
}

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

function getStatusVariant(status) {
  const variants = {
    'New': 'info',
    'Open': 'info',
    'In Progress': 'warning',
    'Working': 'warning',
    'Pending': 'warning',
    'Closed': 'gray',
    'Resolved': 'success',
    'Completed': 'success',
    'Won': 'success',
    'Lost': 'danger',
    'Converted': 'success',
  };
  return variants[status] || 'gray';
}

function getStageVariant(stage) {
  const variants = {
    'Qualification': 'info',
    'Needs Analysis': 'info',
    'Proposal': 'warning',
    'Negotiation': 'warning',
    'Closed Won': 'success',
    'Closed Lost': 'danger',
  };
  return variants[stage] || 'gray';
}

function getFormFields(objectType) {
  const fieldConfigs = {
    Account: [
      { name: 'name', label: 'Account Name', required: true },
      { name: 'type', label: 'Type', type: 'select', options: ['Prospect', 'Customer', 'Partner', 'Competitor'] },
      { name: 'industry', label: 'Industry', type: 'select', options: ['Technology', 'Finance', 'Healthcare', 'Manufacturing', 'Retail', 'Other'] },
      { name: 'website', label: 'Website' },
      { name: 'phone', label: 'Phone', type: 'tel' },
      { name: 'annual_revenue', label: 'Annual Revenue', type: 'number' },
      { name: 'employees', label: 'Employees', type: 'number' },
      { name: 'description', label: 'Description', type: 'textarea', fullWidth: true },
    ],
    Contact: [
      { name: 'first_name', label: 'First Name' },
      { name: 'last_name', label: 'Last Name', required: true },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'phone', label: 'Phone', type: 'tel' },
      { name: 'mobile', label: 'Mobile', type: 'tel' },
      { name: 'title', label: 'Title' },
      { name: 'department', label: 'Department' },
    ],
    Lead: [
      { name: 'first_name', label: 'First Name' },
      { name: 'last_name', label: 'Last Name', required: true },
      { name: 'company', label: 'Company', required: true },
      { name: 'title', label: 'Title' },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'phone', label: 'Phone', type: 'tel' },
      { name: 'status', label: 'Status', type: 'select', options: ['New', 'Working', 'Nurturing', 'Qualified', 'Unqualified'] },
      { name: 'lead_source', label: 'Lead Source', type: 'select', options: ['Web', 'Referral', 'Trade Show', 'Cold Call', 'Other'] },
    ],
    Opportunity: [
      { name: 'name', label: 'Opportunity Name', required: true },
      { name: 'amount', label: 'Amount', type: 'number' },
      { name: 'close_date', label: 'Close Date', type: 'date', required: true },
      { name: 'stage', label: 'Stage', type: 'select', options: ['Qualification', 'Needs Analysis', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'] },
      { name: 'probability', label: 'Probability (%)', type: 'number' },
      { name: 'type', label: 'Type', type: 'select', options: ['New Business', 'Existing Business', 'Renewal'] },
      { name: 'next_step', label: 'Next Step' },
      { name: 'description', label: 'Description', type: 'textarea', fullWidth: true },
    ],
    Case: [
      { name: 'subject', label: 'Subject', required: true },
      { name: 'status', label: 'Status', type: 'select', options: ['New', 'Working', 'Escalated', 'Closed'] },
      { name: 'priority', label: 'Priority', type: 'select', options: ['Low', 'Medium', 'High', 'Critical'] },
      { name: 'origin', label: 'Origin', type: 'select', options: ['Email', 'Phone', 'Web', 'Chat'] },
      { name: 'type', label: 'Type', type: 'select', options: ['Question', 'Problem', 'Feature Request'] },
      { name: 'description', label: 'Description', type: 'textarea', fullWidth: true },
    ],
  };

  return fieldConfigs[objectType] || [];
}

export default RecordDetail;
