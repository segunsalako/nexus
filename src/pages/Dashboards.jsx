// ============================================================================
// NEXUS CRM/ERP - DASHBOARDS PAGE
// ============================================================================

import React, { useState } from 'react';
import { useQuery, useModal, useToast } from '../hooks';
import { dashboardsService } from '../services/api';
import { 
  Icon, Button, Card, CardHeader, CardBody, Badge, 
  Spinner, EmptyState, Modal, Input, Select
} from '../components/ui';
import { BarChart, PieChart, LineChart } from '../components/charts';
import { DashboardBuilder } from '../components/DashboardBuilder';

const DashboardsPage = () => {
  const toast = useToast();
  const [selectedDashboard, setSelectedDashboard] = useState(null);
  const [builderMode, setBuilderMode] = useState(false);
  const [editingDashboard, setEditingDashboard] = useState(null);
  const createModal = useModal();

  const { data, loading, refetch } = useQuery(() => dashboardsService.list(), []);
  const dashboards = data?.data || [];

  // If in builder mode, show the DashboardBuilder
  if (builderMode) {
    return (
      <DashboardBuilder
        dashboard={editingDashboard}
        onSave={() => {
          setBuilderMode(false);
          setEditingDashboard(null);
          refetch();
        }}
        onCancel={() => {
          setBuilderMode(false);
          setEditingDashboard(null);
        }}
      />
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1><Icon name="pieChart" /> Dashboards</h1>
          <p>Visualize your data with custom dashboards</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button variant="secondary" onClick={() => createModal.open()}>
            <Icon name="plus" /> Quick Create
          </Button>
          <Button onClick={() => setBuilderMode(true)}>
            <Icon name="edit" /> Dashboard Builder
          </Button>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
          <Spinner />
        </div>
      ) : dashboards.length === 0 ? (
        <EmptyState
          icon="pieChart"
          title="No dashboards yet"
          description="Create your first dashboard to visualize your data"
          action={
            <Button onClick={() => createModal.open()}>
              <Icon name="plus" /> Create Dashboard
            </Button>
          }
        />
      ) : (
        <div className="grid-3" style={{ gap: '1rem' }}>
          {dashboards.map((dashboard) => (
            <DashboardCard 
              key={dashboard.id} 
              dashboard={dashboard} 
              onClick={() => setSelectedDashboard(dashboard)}
            />
          ))}
        </div>
      )}

      {/* Dashboard Viewer */}
      <Modal
        isOpen={!!selectedDashboard}
        onClose={() => setSelectedDashboard(null)}
        title={selectedDashboard?.name}
        size="full"
      >
        {selectedDashboard && <DashboardViewer dashboard={selectedDashboard} />}
      </Modal>

      {/* Create Dashboard Modal */}
      <Modal
        isOpen={createModal.isOpen}
        onClose={createModal.close}
        title="Create Dashboard"
      >
        <CreateDashboardForm
          onSave={async (data) => {
            await dashboardsService.create(data);
            toast.success('Dashboard created');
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
// DASHBOARD CARD
// ============================================================================

const DashboardCard = ({ dashboard, onClick }) => (
  <Card style={{ cursor: 'pointer' }} onClick={onClick}>
    <CardBody>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
        <div style={{
          width: 40,
          height: 40,
          borderRadius: 'var(--radius-lg)',
          background: 'var(--info-light)',
          color: 'var(--info)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <Icon name="pieChart" />
        </div>
        {dashboard.is_default && <Badge variant="primary">Default</Badge>}
      </div>
      <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.25rem' }}>{dashboard.name}</h3>
      <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
        {dashboard.description || 'Custom dashboard'}
      </p>
      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
        Updated: {new Date(dashboard.updated_at || dashboard.created_at).toLocaleDateString()}
      </div>
    </CardBody>
  </Card>
);

// ============================================================================
// DASHBOARD VIEWER
// ============================================================================

const DashboardViewer = ({ dashboard }) => {
  const { data, loading } = useQuery(
    () => dashboardsService.get(dashboard.id),
    [dashboard.id]
  );

  const components = data?.data?.components || [];

  if (loading) return <Spinner />;

  return (
    <div>
      <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
        <Button variant="secondary" size="sm">
          <Icon name="edit" /> Edit
        </Button>
        <Button variant="secondary" size="sm">
          <Icon name="refresh" /> Refresh
        </Button>
      </div>

      {components.length === 0 ? (
        <EmptyState
          icon="pieChart"
          title="Empty dashboard"
          description="Add components to start building your dashboard"
          action={<Button><Icon name="plus" /> Add Component</Button>}
        />
      ) : (
        <div className="grid-2" style={{ gap: '1rem' }}>
          {components.map((component) => (
            <DashboardComponent key={component.id} component={component} />
          ))}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// DASHBOARD COMPONENT
// ============================================================================

const DashboardComponent = ({ component }) => {
  return (
    <Card style={{ gridColumn: component.col_span > 1 ? `span ${component.col_span}` : undefined }}>
      <CardHeader title={component.title || 'Component'} />
      <CardBody style={{ minHeight: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          <Icon name="pieChart" size={48} style={{ opacity: 0.3, marginBottom: '0.5rem' }} />
          <div>{component.component_type}</div>
        </div>
      </CardBody>
    </Card>
  );
};

// ============================================================================
// CREATE DASHBOARD FORM
// ============================================================================

const CreateDashboardForm = ({ onSave, onCancel }) => {
  const [values, setValues] = useState({
    name: '',
    description: '',
    is_default: false,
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
        label="Dashboard Name *"
        value={values.name}
        onChange={(e) => setValues({ ...values, name: e.target.value })}
        required
      />
      <div style={{ marginTop: '1rem' }}>
        <Input
          label="Description"
          value={values.description}
          onChange={(e) => setValues({ ...values, description: e.target.value })}
        />
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={saving}>Create Dashboard</Button>
      </div>
    </form>
  );
};

export default DashboardsPage;
