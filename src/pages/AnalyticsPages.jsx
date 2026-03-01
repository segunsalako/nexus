// ============================================================================
// NEXUS CRM/ERP - ANALYTICS PAGES
// Reports and Dashboards module
// ============================================================================

import React, { useState } from 'react';
import { useQuery, useModal } from '../hooks';
import { 
  Icon, Button, Card, CardHeader, CardBody, Badge, Modal, 
  Input, Select, Tabs, Spinner, EmptyState 
} from '../components/ui';
import { reportsService, dashboardsService } from '../services/api';

// ============================================================================
// REPORTS PAGE
// ============================================================================

export const ReportsPage = () => {
  const [selectedReport, setSelectedReport] = useState(null);
  const [activeFolder, setActiveFolder] = useState('all');
  const createModal = useModal();

  const { data: reports, loading, refetch } = useQuery(
    () => reportsService.list(),
    []
  );

  const folders = [
    { id: 'all', name: 'All Reports', icon: 'folder' },
    { id: 'my', name: 'My Reports', icon: 'user' },
    { id: 'shared', name: 'Shared with Me', icon: 'users' },
    { id: 'recent', name: 'Recently Viewed', icon: 'clock' },
    { id: 'favorites', name: 'Favorites', icon: 'star' },
  ];

  const reportTypes = [
    { type: 'Tabular', icon: 'menu', description: 'Simple list of records' },
    { type: 'Summary', icon: 'barChart', description: 'Grouped data with subtotals' },
    { type: 'Matrix', icon: 'grid', description: 'Two-dimensional grouping' },
    { type: 'Joined', icon: 'link', description: 'Multiple related report types' },
  ];

  if (selectedReport) {
    return (
      <ReportViewer 
        reportId={selectedReport.id} 
        onBack={() => setSelectedReport(null)} 
      />
    );
  }

  return (
    <div className="reports-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1><Icon name="barChart" /> Reports</h1>
          <p>Create and run reports to analyze your data</p>
        </div>
        <Button onClick={() => createModal.open()}>
          <Icon name="plus" /> New Report
        </Button>
      </div>

      <div style={{ display: 'flex', gap: '1.5rem' }}>
        {/* Sidebar - Folders */}
        <Card style={{ width: 240, flexShrink: 0 }}>
          <CardBody style={{ padding: 0 }}>
            {folders.map(folder => (
              <div
                key={folder.id}
                onClick={() => setActiveFolder(folder.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem 1rem',
                  cursor: 'pointer',
                  background: activeFolder === folder.id ? 'var(--primary-light)' : undefined,
                  color: activeFolder === folder.id ? 'var(--primary)' : 'var(--text-primary)',
                  fontWeight: activeFolder === folder.id ? 500 : 400,
                }}
              >
                <Icon name={folder.icon} size={16} />
                {folder.name}
              </div>
            ))}
          </CardBody>
        </Card>

        {/* Report List */}
        <div style={{ flex: 1 }}>
          {/* Search */}
          <div style={{ marginBottom: '1rem' }}>
            <Input icon="search" placeholder="Search reports..." />
          </div>

          {/* Reports Grid */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
              <Spinner size={32} />
            </div>
          ) : (reports?.data || sampleReports).length === 0 ? (
            <EmptyState
              icon="barChart"
              title="No reports yet"
              description="Create your first report to start analyzing data"
              action={<Button onClick={() => createModal.open()}><Icon name="plus" /> Create Report</Button>}
            />
          ) : (
            <div className="grid-3" style={{ gap: '1rem' }}>
              {(reports?.data || sampleReports).map((report, i) => (
                <ReportCard 
                  key={i} 
                  report={report} 
                  onClick={() => setSelectedReport(report)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Report Modal */}
      <Modal
        isOpen={createModal.isOpen}
        onClose={createModal.close}
        title="New Report"
        size="lg"
      >
        <CreateReportForm 
          onSave={async (data) => {
            await reportsService.create(data);
            createModal.close();
            refetch();
          }}
          onCancel={createModal.close}
        />
      </Modal>
    </div>
  );
};

const ReportCard = ({ report, onClick }) => (
  <Card 
    style={{ cursor: 'pointer' }} 
    onClick={onClick}
  >
    <CardBody>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
        <div style={{
          width: 40,
          height: 40,
          borderRadius: 'var(--radius-lg)',
          background: 'var(--primary-light)',
          color: 'var(--primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <Icon name={getReportIcon(report.report_type)} size={20} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{report.name}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {report.object_type} • {report.report_type}
          </div>
        </div>
      </div>
      {report.description && (
        <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '0.75rem' }}>
          {report.description}
        </p>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {report.last_run_at ? `Last run: ${formatDate(report.last_run_at)}` : 'Never run'}
        </span>
        <Badge variant="gray">{report.run_count || 0} runs</Badge>
      </div>
    </CardBody>
  </Card>
);

// ============================================================================
// REPORT VIEWER
// ============================================================================

const ReportViewer = ({ reportId, onBack }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [reportData, setReportData] = useState(null);

  const { data: report, loading } = useQuery(
    () => reportsService.get(reportId),
    [reportId]
  );

  const handleRun = async () => {
    setIsRunning(true);
    try {
      const result = await reportsService.run(reportId);
      setReportData(result);
    } finally {
      setIsRunning(false);
    }
  };

  const handleExport = async (format) => {
    await reportsService.export(reportId, format);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <Spinner size={32} />
      </div>
    );
  }

  const reportConfig = report?.data;

  return (
    <div className="report-viewer">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Button variant="ghost" onClick={onBack}>
            <Icon name="chevronLeft" />
          </Button>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{reportConfig?.name}</h1>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              {reportConfig?.object_type} • {reportConfig?.report_type} Report
            </div>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button variant="secondary" onClick={() => handleExport('csv')}>
            <Icon name="download" /> Export
          </Button>
          <Button variant="secondary">
            <Icon name="edit" /> Edit
          </Button>
          <Button onClick={handleRun} loading={isRunning}>
            <Icon name="play" /> Run Report
          </Button>
        </div>
      </div>

      {/* Filters Bar */}
      <Card style={{ marginBottom: '1rem' }}>
        <div style={{ padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Filters:</span>
          <Button variant="ghost" size="sm">
            <Icon name="plus" size={14} /> Add Filter
          </Button>
        </div>
      </Card>

      {/* Report Results */}
      <Card>
        {!reportData ? (
          <div style={{ textAlign: 'center', padding: '4rem' }}>
            <Icon name="barChart" size={48} style={{ opacity: 0.3 }} />
            <h3 style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Run the report to see results</h3>
            <Button onClick={handleRun} style={{ marginTop: '1rem' }}>
              <Icon name="play" /> Run Report
            </Button>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  {(reportData.meta?.columns || []).map((col, i) => (
                    <th key={i}>{col.label || col.field}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(reportData.data || []).map((row, i) => (
                  <tr key={i}>
                    {(reportData.meta?.columns || []).map((col, j) => (
                      <td key={j}>{row[col.field]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};

// ============================================================================
// DASHBOARDS PAGE
// ============================================================================

export const DashboardsPage = () => {
  const [selectedDashboard, setSelectedDashboard] = useState(null);
  const createModal = useModal();

  const { data: dashboards, loading, refetch } = useQuery(
    () => dashboardsService.list(),
    []
  );

  if (selectedDashboard) {
    return (
      <DashboardViewer 
        dashboardId={selectedDashboard.id} 
        onBack={() => setSelectedDashboard(null)}
      />
    );
  }

  return (
    <div className="dashboards-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1><Icon name="pieChart" /> Dashboards</h1>
          <p>Visual insights into your business data</p>
        </div>
        <Button onClick={() => createModal.open()}>
          <Icon name="plus" /> New Dashboard
        </Button>
      </div>

      {/* Dashboard Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <Spinner size={32} />
        </div>
      ) : (
        <div className="grid-3" style={{ gap: '1.5rem' }}>
          {(dashboards?.data || sampleDashboards).map((dashboard, i) => (
            <DashboardCard 
              key={i} 
              dashboard={dashboard}
              onClick={() => setSelectedDashboard(dashboard)}
            />
          ))}
        </div>
      )}

      {/* Create Dashboard Modal */}
      <Modal
        isOpen={createModal.isOpen}
        onClose={createModal.close}
        title="New Dashboard"
      >
        <CreateDashboardForm
          onSave={async (data) => {
            await dashboardsService.create(data);
            createModal.close();
            refetch();
          }}
          onCancel={createModal.close}
        />
      </Modal>
    </div>
  );
};

const DashboardCard = ({ dashboard, onClick }) => (
  <Card style={{ cursor: 'pointer' }} onClick={onClick}>
    <div style={{ height: 160, background: 'var(--bg-secondary)', borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="pieChart" size={48} style={{ opacity: 0.2 }} />
    </div>
    <CardBody>
      <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{dashboard.name}</div>
      <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
        {dashboard.description || 'No description'}
      </p>
      {dashboard.is_default && <Badge variant="primary" style={{ marginTop: '0.5rem' }}>Default</Badge>}
    </CardBody>
  </Card>
);

// ============================================================================
// DASHBOARD VIEWER
// ============================================================================

const DashboardViewer = ({ dashboardId, onBack }) => {
  const [isEditing, setIsEditing] = useState(false);

  const { data: dashboard, loading, refetch } = useQuery(
    () => dashboardsService.get(dashboardId),
    [dashboardId]
  );

  const handleRefresh = async () => {
    await dashboardsService.refresh(dashboardId);
    refetch();
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <Spinner size={32} />
      </div>
    );
  }

  const dashboardConfig = dashboard?.data;
  const components = dashboardConfig?.components || [];

  return (
    <div className="dashboard-viewer">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Button variant="ghost" onClick={onBack}>
            <Icon name="chevronLeft" />
          </Button>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{dashboardConfig?.name}</h1>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              {dashboardConfig?.description || 'Dashboard'}
            </div>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button variant="secondary" onClick={handleRefresh}>
            <Icon name="refresh" /> Refresh
          </Button>
          <Button variant="secondary" onClick={() => setIsEditing(!isEditing)}>
            <Icon name={isEditing ? 'check' : 'edit'} /> {isEditing ? 'Done' : 'Edit'}
          </Button>
          {isEditing && (
            <Button>
              <Icon name="plus" /> Add Component
            </Button>
          )}
        </div>
      </div>

      {/* Dashboard Grid */}
      {components.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem' }}>
          <Icon name="pieChart" size={48} style={{ opacity: 0.3 }} />
          <h3 style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>This dashboard is empty</h3>
          <Button onClick={() => setIsEditing(true)} style={{ marginTop: '1rem' }}>
            <Icon name="plus" /> Add Component
          </Button>
        </div>
      ) : (
        <div className="grid-2" style={{ gap: '1.5rem' }}>
          {components.map((component, i) => (
            <DashboardComponent 
              key={i} 
              component={component}
              isEditing={isEditing}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const DashboardComponent = ({ component, isEditing }) => {
  const config = component.config || {};

  return (
    <Card style={{ gridColumn: `span ${component.col_span || 1}`, gridRow: `span ${component.row_span || 1}` }}>
      <CardHeader title={component.title || 'Component'}>
        {isEditing && (
          <Button variant="ghost" size="sm">
            <Icon name="moreVertical" size={16} />
          </Button>
        )}
      </CardHeader>
      <CardBody style={{ minHeight: 200 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
          <Icon name={getComponentIcon(component.component_type)} size={32} style={{ opacity: 0.3 }} />
        </div>
      </CardBody>
    </Card>
  );
};

// ============================================================================
// FORMS
// ============================================================================

const CreateReportForm = ({ onSave, onCancel }) => {
  const [values, setValues] = useState({ name: '', object_type: 'Account', report_type: 'Tabular' });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(values); }}>
      <Input 
        label="Report Name" 
        value={values.name}
        onChange={(e) => setValues(v => ({ ...v, name: e.target.value }))}
        required
      />
      <Select
        label="Report Object"
        value={values.object_type}
        onChange={(e) => setValues(v => ({ ...v, object_type: e.target.value }))}
        options={['Account', 'Contact', 'Lead', 'Opportunity', 'Case', 'Task']}
      />
      <Select
        label="Report Type"
        value={values.report_type}
        onChange={(e) => setValues(v => ({ ...v, report_type: e.target.value }))}
        options={['Tabular', 'Summary', 'Matrix']}
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit">Create Report</Button>
      </div>
    </form>
  );
};

const CreateDashboardForm = ({ onSave, onCancel }) => {
  const [values, setValues] = useState({ name: '', description: '' });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(values); }}>
      <Input 
        label="Dashboard Name" 
        value={values.name}
        onChange={(e) => setValues(v => ({ ...v, name: e.target.value }))}
        required
      />
      <Input 
        label="Description" 
        value={values.description}
        onChange={(e) => setValues(v => ({ ...v, description: e.target.value }))}
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit">Create Dashboard</Button>
      </div>
    </form>
  );
};

// ============================================================================
// SAMPLE DATA & HELPERS
// ============================================================================

const sampleReports = [
  { id: 1, name: 'Pipeline by Stage', object_type: 'Opportunity', report_type: 'Summary', run_count: 45, last_run_at: new Date().toISOString() },
  { id: 2, name: 'New Leads This Month', object_type: 'Lead', report_type: 'Tabular', run_count: 23, last_run_at: new Date().toISOString() },
  { id: 3, name: 'Closed Won Analysis', object_type: 'Opportunity', report_type: 'Matrix', run_count: 12 },
  { id: 4, name: 'Account Overview', object_type: 'Account', report_type: 'Summary', run_count: 67, last_run_at: new Date().toISOString() },
  { id: 5, name: 'Open Cases by Priority', object_type: 'Case', report_type: 'Summary', run_count: 34 },
  { id: 6, name: 'Tasks Due This Week', object_type: 'Task', report_type: 'Tabular', run_count: 89, last_run_at: new Date().toISOString() },
];

const sampleDashboards = [
  { id: 1, name: 'Sales Executive Dashboard', description: 'Key metrics for sales leadership', is_default: true },
  { id: 2, name: 'Marketing Overview', description: 'Campaign performance and lead generation' },
  { id: 3, name: 'Service Metrics', description: 'Case volume and resolution times' },
  { id: 4, name: 'Operations Dashboard', description: 'Order fulfillment and inventory' },
];

function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString();
}

function getReportIcon(type) {
  const icons = { 'Tabular': 'menu', 'Summary': 'barChart', 'Matrix': 'grid', 'Joined': 'link' };
  return icons[type] || 'barChart';
}

function getComponentIcon(type) {
  const icons = { 'Chart': 'pieChart', 'Metric': 'activity', 'Table': 'menu', 'Gauge': 'target' };
  return icons[type] || 'pieChart';
}

export default { ReportsPage, DashboardsPage };
