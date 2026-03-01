// ============================================================================
// NEXUS CRM/ERP - REPORT BUILDER
// Visual report builder with drag-and-drop columns, filters, groupings
// ============================================================================

import React, { useState, useCallback } from 'react';
import { useToast, useMutation } from '../hooks';
import { reportsService, metadataService } from '../services/api';
import { 
  Icon, Button, Card, CardHeader, CardBody, Badge, 
  Modal, Input, Select, Checkbox, Tabs
} from './ui';
import { BarChart, PieChart, LineChart, FunnelChart } from './charts';

// ============================================================================
// REPORT BUILDER MAIN COMPONENT
// ============================================================================

export const ReportBuilder = ({ 
  report = null, 
  onSave, 
  onCancel 
}) => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('columns');
  
  // Report configuration state
  const [config, setConfig] = useState({
    name: report?.name || 'New Report',
    description: report?.description || '',
    objectType: report?.object_type || 'Opportunity',
    reportType: report?.report_type || 'Tabular',
    columns: report?.columns ? JSON.parse(report.columns) : [],
    filters: report?.filters ? JSON.parse(report.filters) : [],
    groupings: report?.groupings ? JSON.parse(report.groupings) : [],
    chartConfig: report?.chart_config ? JSON.parse(report.chart_config) : null,
    sortBy: report?.sort_by || null,
    sortOrder: report?.sort_order || 'asc',
  });

  // Preview data
  const [previewData, setPreviewData] = useState([]);
  const [previewLoading, setPreviewLoading] = useState(false);

  // Available fields for selected object
  const availableFields = getFieldsForObject(config.objectType);

  // Update config
  const updateConfig = useCallback((key, value) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  }, []);

  // Add column
  const addColumn = useCallback((field) => {
    if (!config.columns.find(c => c.field === field.name)) {
      updateConfig('columns', [...config.columns, {
        field: field.name,
        label: field.label,
        type: field.type,
        width: 150,
      }]);
    }
  }, [config.columns, updateConfig]);

  // Remove column
  const removeColumn = useCallback((fieldName) => {
    updateConfig('columns', config.columns.filter(c => c.field !== fieldName));
  }, [config.columns, updateConfig]);

  // Add filter
  const addFilter = useCallback(() => {
    updateConfig('filters', [...config.filters, {
      field: availableFields[0]?.name || '',
      operator: 'equals',
      value: '',
    }]);
  }, [config.filters, availableFields, updateConfig]);

  // Remove filter
  const removeFilter = useCallback((index) => {
    updateConfig('filters', config.filters.filter((_, i) => i !== index));
  }, [config.filters, updateConfig]);

  // Update filter
  const updateFilter = useCallback((index, updates) => {
    const newFilters = [...config.filters];
    newFilters[index] = { ...newFilters[index], ...updates };
    updateConfig('filters', newFilters);
  }, [config.filters, updateConfig]);

  // Add grouping
  const addGrouping = useCallback((field) => {
    if (!config.groupings.find(g => g.field === field)) {
      updateConfig('groupings', [...config.groupings, { field }]);
    }
  }, [config.groupings, updateConfig]);

  // Remove grouping
  const removeGrouping = useCallback((field) => {
    updateConfig('groupings', config.groupings.filter(g => g.field !== field));
  }, [config.groupings, updateConfig]);

  // Run preview
  const runPreview = useCallback(async () => {
    setPreviewLoading(true);
    try {
      // Simulate preview data
      const mockData = generateMockPreviewData(config.objectType, config.columns);
      setPreviewData(mockData);
      toast.success('Preview loaded');
    } catch (err) {
      toast.error('Failed to load preview');
    } finally {
      setPreviewLoading(false);
    }
  }, [config, toast]);

  // Save report
  const saveReport = useMutation(
    async () => {
      const reportData = {
        name: config.name,
        description: config.description,
        object_type: config.objectType,
        report_type: config.reportType,
        columns: JSON.stringify(config.columns),
        filters: JSON.stringify(config.filters),
        groupings: JSON.stringify(config.groupings),
        chart_config: JSON.stringify(config.chartConfig),
        sort_by: config.sortBy,
        sort_order: config.sortOrder,
      };

      if (report?.id) {
        return reportsService.update(report.id, reportData);
      }
      return reportsService.create(reportData);
    },
    {
      onSuccess: () => {
        toast.success('Report saved');
        onSave?.();
      },
      onError: (err) => toast.error(err.message),
    }
  );

  return (
    <div className="report-builder" style={{ display: 'flex', flexDirection: 'column', height: '80vh' }}>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        padding: '1rem',
        borderBottom: '1px solid var(--border-color)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Input
            value={config.name}
            onChange={(e) => updateConfig('name', e.target.value)}
            style={{ fontSize: '1.25rem', fontWeight: 600, border: 'none', padding: 0, width: 300 }}
            placeholder="Report Name"
          />
          <Badge variant="gray">{config.reportType}</Badge>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
          <Button variant="secondary" onClick={runPreview} loading={previewLoading}>
            <Icon name="play" /> Preview
          </Button>
          <Button onClick={() => saveReport.mutate()} loading={saveReport.loading}>
            <Icon name="check" /> Save Report
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left Panel - Configuration */}
        <div style={{ 
          width: 320, 
          borderRight: '1px solid var(--border-color)', 
          overflow: 'auto',
          background: 'var(--bg-secondary)'
        }}>
          {/* Object Selection */}
          <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
              Report Object
            </label>
            <Select
              value={config.objectType}
              onChange={(e) => {
                updateConfig('objectType', e.target.value);
                updateConfig('columns', []);
                updateConfig('filters', []);
                updateConfig('groupings', []);
              }}
              options={[
                { value: 'Opportunity', label: 'Opportunities' },
                { value: 'Account', label: 'Accounts' },
                { value: 'Contact', label: 'Contacts' },
                { value: 'Lead', label: 'Leads' },
                { value: 'Case', label: 'Cases' },
                { value: 'Task', label: 'Tasks' },
              ]}
            />
          </div>

          {/* Report Type */}
          <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
              Report Type
            </label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {['Tabular', 'Summary', 'Matrix'].map(type => (
                <Button
                  key={type}
                  size="sm"
                  variant={config.reportType === type ? 'primary' : 'secondary'}
                  onClick={() => updateConfig('reportType', type)}
                >
                  {type}
                </Button>
              ))}
            </div>
          </div>

          {/* Tabs */}
          <Tabs
            tabs={[
              { key: 'columns', label: 'Columns', count: config.columns.length },
              { key: 'filters', label: 'Filters', count: config.filters.length },
              { key: 'groupings', label: 'Groups', count: config.groupings.length },
              { key: 'chart', label: 'Chart' },
            ]}
            activeTab={activeTab}
            onChange={setActiveTab}
          />

          {/* Tab Content */}
          <div style={{ padding: '1rem' }}>
            {activeTab === 'columns' && (
              <ColumnsPanel
                availableFields={availableFields}
                selectedColumns={config.columns}
                onAddColumn={addColumn}
                onRemoveColumn={removeColumn}
              />
            )}

            {activeTab === 'filters' && (
              <FiltersPanel
                availableFields={availableFields}
                filters={config.filters}
                onAddFilter={addFilter}
                onRemoveFilter={removeFilter}
                onUpdateFilter={updateFilter}
              />
            )}

            {activeTab === 'groupings' && (
              <GroupingsPanel
                availableFields={availableFields}
                groupings={config.groupings}
                onAddGrouping={addGrouping}
                onRemoveGrouping={removeGrouping}
              />
            )}

            {activeTab === 'chart' && (
              <ChartPanel
                config={config.chartConfig}
                onChange={(chartConfig) => updateConfig('chartConfig', chartConfig)}
                columns={config.columns}
              />
            )}
          </div>
        </div>

        {/* Right Panel - Preview */}
        <div style={{ flex: 1, overflow: 'auto', padding: '1rem' }}>
          <ReportPreview
            config={config}
            data={previewData}
            loading={previewLoading}
          />
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// COLUMNS PANEL
// ============================================================================

const ColumnsPanel = ({ availableFields, selectedColumns, onAddColumn, onRemoveColumn }) => {
  const [search, setSearch] = useState('');

  const filteredFields = availableFields.filter(f =>
    f.label.toLowerCase().includes(search.toLowerCase()) ||
    f.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {/* Selected Columns */}
      {selectedColumns.length > 0 && (
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
            Selected Columns ({selectedColumns.length})
          </label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            {selectedColumns.map((col, i) => (
              <div
                key={col.field}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.5rem',
                  background: 'var(--bg-primary)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Icon name="menu" size={14} style={{ cursor: 'grab', color: 'var(--text-muted)' }} />
                  <span style={{ fontSize: '0.8125rem' }}>{col.label}</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onRemoveColumn(col.field)}
                  style={{ padding: '0.25rem' }}
                >
                  <Icon name="x" size={14} />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Available Fields */}
      <div>
        <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
          Available Fields
        </label>
        <Input
          icon="search"
          placeholder="Search fields..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ marginBottom: '0.5rem' }}
        />
        <div style={{ maxHeight: 300, overflow: 'auto' }}>
          {filteredFields.map(field => {
            const isSelected = selectedColumns.some(c => c.field === field.name);
            return (
              <div
                key={field.name}
                onClick={() => !isSelected && onAddColumn(field)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.5rem',
                  cursor: isSelected ? 'default' : 'pointer',
                  borderRadius: 'var(--radius-md)',
                  opacity: isSelected ? 0.5 : 1,
                  background: isSelected ? 'var(--bg-tertiary)' : 'transparent',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.8125rem' }}>{field.label}</div>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>{field.type}</div>
                </div>
                {!isSelected && <Icon name="plus" size={14} />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// FILTERS PANEL
// ============================================================================

const FiltersPanel = ({ availableFields, filters, onAddFilter, onRemoveFilter, onUpdateFilter }) => {
  const operators = {
    text: [
      { value: 'equals', label: 'Equals' },
      { value: 'not_equals', label: 'Not Equals' },
      { value: 'contains', label: 'Contains' },
      { value: 'starts_with', label: 'Starts With' },
      { value: 'ends_with', label: 'Ends With' },
    ],
    number: [
      { value: 'equals', label: 'Equals' },
      { value: 'not_equals', label: 'Not Equals' },
      { value: 'greater_than', label: 'Greater Than' },
      { value: 'less_than', label: 'Less Than' },
      { value: 'between', label: 'Between' },
    ],
    date: [
      { value: 'equals', label: 'Equals' },
      { value: 'before', label: 'Before' },
      { value: 'after', label: 'After' },
      { value: 'between', label: 'Between' },
      { value: 'this_month', label: 'This Month' },
      { value: 'this_quarter', label: 'This Quarter' },
      { value: 'this_year', label: 'This Year' },
    ],
    picklist: [
      { value: 'equals', label: 'Equals' },
      { value: 'not_equals', label: 'Not Equals' },
      { value: 'in', label: 'In' },
    ],
  };

  return (
    <div>
      {filters.map((filter, i) => {
        const field = availableFields.find(f => f.name === filter.field);
        const fieldType = field?.type || 'text';
        const fieldOperators = operators[fieldType] || operators.text;

        return (
          <div
            key={i}
            style={{
              padding: '0.75rem',
              background: 'var(--bg-primary)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-color)',
              marginBottom: '0.5rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <Badge variant="gray">Filter {i + 1}</Badge>
              <Button variant="ghost" size="sm" onClick={() => onRemoveFilter(i)}>
                <Icon name="x" size={14} />
              </Button>
            </div>
            
            <Select
              value={filter.field}
              onChange={(e) => onUpdateFilter(i, { field: e.target.value })}
              options={availableFields.map(f => ({ value: f.name, label: f.label }))}
              style={{ marginBottom: '0.5rem' }}
            />
            
            <Select
              value={filter.operator}
              onChange={(e) => onUpdateFilter(i, { operator: e.target.value })}
              options={fieldOperators}
              style={{ marginBottom: '0.5rem' }}
            />
            
            <Input
              placeholder="Value"
              value={filter.value}
              onChange={(e) => onUpdateFilter(i, { value: e.target.value })}
            />
          </div>
        );
      })}

      <Button variant="secondary" onClick={onAddFilter} style={{ width: '100%' }}>
        <Icon name="plus" /> Add Filter
      </Button>
    </div>
  );
};

// ============================================================================
// GROUPINGS PANEL
// ============================================================================

const GroupingsPanel = ({ availableFields, groupings, onAddGrouping, onRemoveGrouping }) => {
  const groupableFields = availableFields.filter(f => 
    ['picklist', 'date', 'lookup'].includes(f.type) || f.name.includes('_id')
  );

  return (
    <div>
      {groupings.length > 0 && (
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
            Group By
          </label>
          {groupings.map((g, i) => {
            const field = availableFields.find(f => f.name === g.field);
            return (
              <div
                key={g.field}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.5rem',
                  background: 'var(--bg-primary)',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '0.25rem',
                }}
              >
                <span style={{ fontSize: '0.8125rem' }}>{field?.label || g.field}</span>
                <Button variant="ghost" size="sm" onClick={() => onRemoveGrouping(g.field)}>
                  <Icon name="x" size={14} />
                </Button>
              </div>
            );
          })}
        </div>
      )}

      <Select
        placeholder="Add grouping..."
        onChange={(e) => {
          if (e.target.value) {
            onAddGrouping(e.target.value);
            e.target.value = '';
          }
        }}
        options={[
          { value: '', label: 'Select field...' },
          ...groupableFields
            .filter(f => !groupings.find(g => g.field === f.name))
            .map(f => ({ value: f.name, label: f.label }))
        ]}
      />
    </div>
  );
};

// ============================================================================
// CHART PANEL
// ============================================================================

const ChartPanel = ({ config, onChange, columns }) => {
  const chartConfig = config || { type: null };

  return (
    <div>
      <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
        Chart Type
      </label>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '1rem' }}>
        {[
          { type: 'bar', icon: 'barChart', label: 'Bar' },
          { type: 'line', icon: 'activity', label: 'Line' },
          { type: 'pie', icon: 'pieChart', label: 'Pie' },
          { type: 'donut', icon: 'target', label: 'Donut' },
          { type: 'funnel', icon: 'filter', label: 'Funnel' },
          { type: null, icon: 'x', label: 'None' },
        ].map(opt => (
          <Button
            key={opt.type || 'none'}
            variant={chartConfig.type === opt.type ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => onChange({ ...chartConfig, type: opt.type })}
            style={{ flexDirection: 'column', height: 60, gap: '0.25rem' }}
          >
            <Icon name={opt.icon} />
            <span style={{ fontSize: '0.6875rem' }}>{opt.label}</span>
          </Button>
        ))}
      </div>

      {chartConfig.type && (
        <>
          <Select
            label="Value Field"
            value={chartConfig.valueField || ''}
            onChange={(e) => onChange({ ...chartConfig, valueField: e.target.value })}
            options={[
              { value: '', label: 'Select field...' },
              ...columns.filter(c => ['number', 'currency'].includes(c.type)).map(c => ({
                value: c.field,
                label: c.label
              }))
            ]}
            style={{ marginBottom: '0.5rem' }}
          />
          <Select
            label="Label Field"
            value={chartConfig.labelField || ''}
            onChange={(e) => onChange({ ...chartConfig, labelField: e.target.value })}
            options={[
              { value: '', label: 'Select field...' },
              ...columns.map(c => ({ value: c.field, label: c.label }))
            ]}
          />
        </>
      )}
    </div>
  );
};

// ============================================================================
// REPORT PREVIEW
// ============================================================================

const ReportPreview = ({ config, data, loading }) => {
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (config.columns.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
        <Icon name="barChart" size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
        <p>Select columns to preview your report</p>
      </div>
    );
  }

  return (
    <Card>
      {/* Chart */}
      {config.chartConfig?.type && data.length > 0 && (
        <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>
          {config.chartConfig.type === 'bar' && (
            <BarChart
              data={data}
              xKey={config.chartConfig.labelField || config.columns[0]?.field}
              yKey={config.chartConfig.valueField || 'amount'}
              height={250}
            />
          )}
          {config.chartConfig.type === 'pie' && (
            <PieChart
              data={data}
              labelKey={config.chartConfig.labelField || config.columns[0]?.field}
              valueKey={config.chartConfig.valueField || 'amount'}
              height={250}
            />
          )}
          {config.chartConfig.type === 'donut' && (
            <PieChart
              data={data}
              labelKey={config.chartConfig.labelField || config.columns[0]?.field}
              valueKey={config.chartConfig.valueField || 'amount'}
              height={250}
              donut
            />
          )}
          {config.chartConfig.type === 'line' && (
            <LineChart
              data={data}
              xKey={config.chartConfig.labelField || config.columns[0]?.field}
              series={[{ key: config.chartConfig.valueField || 'amount', name: 'Value' }]}
              height={250}
            />
          )}
          {config.chartConfig.type === 'funnel' && (
            <FunnelChart
              data={data}
              labelKey={config.chartConfig.labelField || config.columns[0]?.field}
              valueKey={config.chartConfig.valueField || 'amount'}
              height={250}
            />
          )}
        </div>
      )}

      {/* Table */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              {config.columns.map(col => (
                <th key={col.field}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={config.columns.length} style={{ textAlign: 'center', padding: '2rem' }}>
                  Click "Preview" to load data
                </td>
              </tr>
            ) : (
              data.map((row, i) => (
                <tr key={i}>
                  {config.columns.map(col => (
                    <td key={col.field}>{formatCellValue(row[col.field], col.type)}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data.length > 0 && (
        <div style={{ padding: '0.75rem 1rem', borderTop: '1px solid var(--border-color)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          Showing {data.length} records
        </div>
      )}
    </Card>
  );
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getFieldsForObject(objectType) {
  const fieldMap = {
    Opportunity: [
      { name: 'name', label: 'Opportunity Name', type: 'text' },
      { name: 'amount', label: 'Amount', type: 'currency' },
      { name: 'stage', label: 'Stage', type: 'picklist' },
      { name: 'probability', label: 'Probability', type: 'number' },
      { name: 'close_date', label: 'Close Date', type: 'date' },
      { name: 'type', label: 'Type', type: 'picklist' },
      { name: 'lead_source', label: 'Lead Source', type: 'picklist' },
      { name: 'account_id', label: 'Account', type: 'lookup' },
      { name: 'owner_id', label: 'Owner', type: 'lookup' },
      { name: 'created_at', label: 'Created Date', type: 'date' },
    ],
    Account: [
      { name: 'name', label: 'Account Name', type: 'text' },
      { name: 'type', label: 'Type', type: 'picklist' },
      { name: 'industry', label: 'Industry', type: 'picklist' },
      { name: 'annual_revenue', label: 'Annual Revenue', type: 'currency' },
      { name: 'employees', label: 'Employees', type: 'number' },
      { name: 'rating', label: 'Rating', type: 'picklist' },
      { name: 'website', label: 'Website', type: 'url' },
      { name: 'phone', label: 'Phone', type: 'phone' },
      { name: 'owner_id', label: 'Owner', type: 'lookup' },
      { name: 'created_at', label: 'Created Date', type: 'date' },
    ],
    Contact: [
      { name: 'first_name', label: 'First Name', type: 'text' },
      { name: 'last_name', label: 'Last Name', type: 'text' },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'phone', label: 'Phone', type: 'phone' },
      { name: 'title', label: 'Title', type: 'text' },
      { name: 'department', label: 'Department', type: 'text' },
      { name: 'account_id', label: 'Account', type: 'lookup' },
      { name: 'owner_id', label: 'Owner', type: 'lookup' },
      { name: 'created_at', label: 'Created Date', type: 'date' },
    ],
    Lead: [
      { name: 'first_name', label: 'First Name', type: 'text' },
      { name: 'last_name', label: 'Last Name', type: 'text' },
      { name: 'company', label: 'Company', type: 'text' },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'phone', label: 'Phone', type: 'phone' },
      { name: 'status', label: 'Status', type: 'picklist' },
      { name: 'lead_source', label: 'Lead Source', type: 'picklist' },
      { name: 'rating', label: 'Rating', type: 'picklist' },
      { name: 'owner_id', label: 'Owner', type: 'lookup' },
      { name: 'created_at', label: 'Created Date', type: 'date' },
    ],
    Case: [
      { name: 'case_number', label: 'Case Number', type: 'text' },
      { name: 'subject', label: 'Subject', type: 'text' },
      { name: 'status', label: 'Status', type: 'picklist' },
      { name: 'priority', label: 'Priority', type: 'picklist' },
      { name: 'origin', label: 'Origin', type: 'picklist' },
      { name: 'type', label: 'Type', type: 'picklist' },
      { name: 'account_id', label: 'Account', type: 'lookup' },
      { name: 'contact_id', label: 'Contact', type: 'lookup' },
      { name: 'owner_id', label: 'Owner', type: 'lookup' },
      { name: 'created_at', label: 'Created Date', type: 'date' },
    ],
    Task: [
      { name: 'subject', label: 'Subject', type: 'text' },
      { name: 'status', label: 'Status', type: 'picklist' },
      { name: 'priority', label: 'Priority', type: 'picklist' },
      { name: 'due_date', label: 'Due Date', type: 'date' },
      { name: 'owner_id', label: 'Owner', type: 'lookup' },
      { name: 'created_at', label: 'Created Date', type: 'date' },
    ],
  };

  return fieldMap[objectType] || [];
}

function generateMockPreviewData(objectType, columns) {
  const mockData = {
    Opportunity: [
      { name: 'Acme Corp - Enterprise', amount: 150000, stage: 'Negotiation', probability: 75, close_date: '2025-02-28' },
      { name: 'TechStart - Annual', amount: 85000, stage: 'Proposal', probability: 50, close_date: '2025-03-15' },
      { name: 'Global Finance - Impl', amount: 200000, stage: 'Needs Analysis', probability: 25, close_date: '2025-04-30' },
      { name: 'HealthCare Plus', amount: 45000, stage: 'Qualification', probability: 10, close_date: '2025-05-15' },
      { name: 'Manufacturing Pro', amount: 120000, stage: 'Proposal', probability: 60, close_date: '2025-03-30' },
    ],
    Account: [
      { name: 'Acme Corporation', type: 'Customer', industry: 'Technology', annual_revenue: 5000000, employees: 250 },
      { name: 'TechStart Inc', type: 'Prospect', industry: 'Technology', annual_revenue: 1000000, employees: 50 },
      { name: 'Global Finance Ltd', type: 'Customer', industry: 'Finance', annual_revenue: 25000000, employees: 500 },
    ],
    Lead: [
      { first_name: 'David', last_name: 'Lee', company: 'StartupXYZ', status: 'New', lead_source: 'Web', rating: 'Hot' },
      { first_name: 'Lisa', last_name: 'Chen', company: 'InnovateCo', status: 'Working', lead_source: 'Referral', rating: 'Warm' },
    ],
    Case: [
      { case_number: 'CASE-001', subject: 'Login issue', status: 'Working', priority: 'High', origin: 'Email' },
      { case_number: 'CASE-002', subject: 'Feature request', status: 'New', priority: 'Medium', origin: 'Web' },
    ],
  };

  return mockData[objectType] || [];
}

function formatCellValue(value, type) {
  if (value === null || value === undefined) return '—';
  
  switch (type) {
    case 'currency':
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
    case 'number':
      return new Intl.NumberFormat('en-US').format(value);
    case 'date':
      return new Date(value).toLocaleDateString();
    case 'percent':
      return `${value}%`;
    default:
      return String(value);
  }
}

export default ReportBuilder;
