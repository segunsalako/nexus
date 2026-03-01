// ============================================================================
// NEXUS CRM/ERP - REPORTS PAGE
// ============================================================================

import React, { useState } from 'react';
import { useQuery, useModal, useToast } from '../hooks';
import { reportsService } from '../services/api';
import { 
  Icon, Button, Card, CardHeader, CardBody, Badge, 
  Spinner, EmptyState, Modal, Input, Select
} from '../components/ui';
import { BarChart, LineChart, PieChart } from '../components/charts';
import { ReportBuilder } from '../components/ReportBuilder';

const ReportsPage = () => {
  const toast = useToast();
  const [selectedReport, setSelectedReport] = useState(null);
  const [builderMode, setBuilderMode] = useState(false);
  const [editingReport, setEditingReport] = useState(null);
  const createModal = useModal();

  const { data, loading, refetch } = useQuery(() => reportsService.list(), []);
  const reports = data?.data || [];

  // Group by folder/type
  const reportTypes = [...new Set(reports.map(r => r.report_type || 'Custom'))];

  // If in builder mode, show the ReportBuilder
  if (builderMode) {
    return (
      <ReportBuilder
        report={editingReport}
        onSave={() => {
          setBuilderMode(false);
          setEditingReport(null);
          refetch();
        }}
        onCancel={() => {
          setBuilderMode(false);
          setEditingReport(null);
        }}
      />
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1><Icon name="barChart" /> Reports</h1>
          <p>Create and manage reports</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button variant="secondary" onClick={() => createModal.open()}>
            <Icon name="plus" /> Quick Create
          </Button>
          <Button onClick={() => setBuilderMode(true)}>
            <Icon name="edit" /> Report Builder
          </Button>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
          <Spinner />
        </div>
      ) : reports.length === 0 ? (
        <EmptyState
          icon="barChart"
          title="No reports yet"
          description="Create your first report to analyze your data"
          action={
            <Button onClick={() => createModal.open()}>
              <Icon name="plus" /> Create Report
            </Button>
          }
        />
      ) : (
        <div className="grid-3" style={{ gap: '1rem' }}>
          {reports.map((report) => (
            <ReportCard 
              key={report.id} 
              report={report} 
              onClick={() => setSelectedReport(report)}
              onRun={async () => {
                toast.info('Running report...');
                const result = await reportsService.run(report.id);
                toast.success(`Report completed: ${result.meta?.rowCount || 0} rows`);
              }}
            />
          ))}
        </div>
      )}

      {/* Report Viewer */}
      <Modal
        isOpen={!!selectedReport}
        onClose={() => setSelectedReport(null)}
        title={selectedReport?.name}
        size="xl"
      >
        {selectedReport && <ReportViewer report={selectedReport} />}
      </Modal>

      {/* Create Report Modal */}
      <Modal
        isOpen={createModal.isOpen}
        onClose={createModal.close}
        title="Create Report"
      >
        <CreateReportForm
          onSave={async (data) => {
            await reportsService.create(data);
            toast.success('Report created');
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
// REPORT CARD
// ============================================================================

const ReportCard = ({ report, onClick, onRun }) => (
  <Card style={{ cursor: 'pointer' }} onClick={onClick}>
    <CardBody>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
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
          <Icon name={getReportIcon(report.report_type)} />
        </div>
        <Badge variant="gray">{report.report_type || 'Custom'}</Badge>
      </div>
      <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.25rem' }}>{report.name}</h3>
      <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
        {report.description || `${report.object_type} Report`}
      </p>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {report.last_run_at ? `Last run: ${new Date(report.last_run_at).toLocaleDateString()}` : 'Never run'}
        </span>
        <Button 
          size="sm" 
          variant="ghost"
          onClick={(e) => { e.stopPropagation(); onRun(); }}
        >
          <Icon name="play" size={14} /> Run
        </Button>
      </div>
    </CardBody>
  </Card>
);

// ============================================================================
// REPORT VIEWER
// ============================================================================

const ReportViewer = ({ report }) => {
  const { data, loading } = useQuery(() => reportsService.run(report.id), [report.id]);
  const rows = data?.data || [];
  const columns = data?.meta?.columns || [];

  if (loading) return <Spinner />;

  return (
    <div>
      <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
        <Button variant="secondary" size="sm">
          <Icon name="download" /> Export
        </Button>
        <Button variant="secondary" size="sm">
          <Icon name="refresh" /> Refresh
        </Button>
      </div>
      
      {rows.length === 0 ? (
        <EmptyState icon="barChart" title="No data" description="This report returned no results" />
      ) : (
        <div className="table-container" style={{ maxHeight: 400 }}>
          <table className="data-table">
            <thead>
              <tr>
                {columns.map((col, i) => (
                  <th key={i}>{col.label || col.field}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, 50).map((row, i) => (
                <tr key={i}>
                  {columns.map((col, j) => (
                    <td key={j}>{row[col.field]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
        Showing {Math.min(50, rows.length)} of {rows.length} rows
      </div>
    </div>
  );
};

// ============================================================================
// CREATE REPORT FORM
// ============================================================================

const CreateReportForm = ({ onSave, onCancel }) => {
  const [values, setValues] = useState({
    name: '',
    object_type: 'Account',
    report_type: 'Tabular',
    description: '',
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
        label="Report Name *"
        value={values.name}
        onChange={(e) => setValues({ ...values, name: e.target.value })}
        required
      />
      <div className="grid-2" style={{ gap: '1rem', marginTop: '1rem' }}>
        <Select
          label="Report Type"
          value={values.report_type}
          onChange={(e) => setValues({ ...values, report_type: e.target.value })}
          options={['Tabular', 'Summary', 'Matrix', 'Joined']}
        />
        <Select
          label="Primary Object"
          value={values.object_type}
          onChange={(e) => setValues({ ...values, object_type: e.target.value })}
          options={['Account', 'Contact', 'Lead', 'Opportunity', 'Case', 'Task']}
        />
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={saving}>Create Report</Button>
      </div>
    </form>
  );
};

function getReportIcon(type) {
  const icons = { 'Tabular': 'menu', 'Summary': 'barChart', 'Matrix': 'grid', 'Joined': 'link' };
  return icons[type] || 'barChart';
}

export default ReportsPage;
