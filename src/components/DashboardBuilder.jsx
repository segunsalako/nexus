// ============================================================================
// NEXUS CRM/ERP - DASHBOARD BUILDER
// Visual dashboard builder with drag-and-drop widgets
// ============================================================================

import React, { useState, useCallback, useRef } from 'react';
import { useToast, useMutation, useQuery } from '../hooks';
import { dashboardsService, reportsService } from '../services/api';
import { 
  Icon, Button, Card, CardHeader, CardBody, Badge, 
  Modal, Input, Select, Tabs
} from './ui';
import { 
  BarChart, LineChart, PieChart, GaugeChart, FunnelChart, 
  Sparkline, MiniChart 
} from './charts';

// ============================================================================
// DASHBOARD BUILDER MAIN COMPONENT
// ============================================================================

export const DashboardBuilder = ({ 
  dashboard = null, 
  onSave, 
  onCancel 
}) => {
  const toast = useToast();
  
  // Dashboard configuration state
  const [config, setConfig] = useState({
    name: dashboard?.name || 'New Dashboard',
    description: dashboard?.description || '',
    columns: dashboard?.columns || 12,
    components: dashboard?.components || [],
  });

  // Selected component for editing
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [showComponentPanel, setShowComponentPanel] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  // Grid drag state
  const [draggingComponent, setDraggingComponent] = useState(null);

  // Fetch available reports for component sources
  const { data: reportsData } = useQuery(() => reportsService.list(), []);
  const availableReports = reportsData?.data || [];

  // Update config
  const updateConfig = useCallback((key, value) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  }, []);

  // Add component
  const addComponent = useCallback((componentConfig) => {
    const newComponent = {
      id: `comp-${Date.now()}`,
      row: 0,
      col: 0,
      rowSpan: componentConfig.defaultRowSpan || 2,
      colSpan: componentConfig.defaultColSpan || 4,
      ...componentConfig,
    };
    updateConfig('components', [...config.components, newComponent]);
    setShowAddModal(false);
  }, [config.components, updateConfig]);

  // Update component
  const updateComponent = useCallback((id, updates) => {
    updateConfig('components', config.components.map(c => 
      c.id === id ? { ...c, ...updates } : c
    ));
  }, [config.components, updateConfig]);

  // Remove component
  const removeComponent = useCallback((id) => {
    updateConfig('components', config.components.filter(c => c.id !== id));
    if (selectedComponent?.id === id) {
      setSelectedComponent(null);
    }
  }, [config.components, selectedComponent, updateConfig]);

  // Move component (drag and drop)
  const moveComponent = useCallback((id, row, col) => {
    updateConfig('components', config.components.map(c =>
      c.id === id ? { ...c, row, col } : c
    ));
  }, [config.components, updateConfig]);

  // Resize component
  const resizeComponent = useCallback((id, rowSpan, colSpan) => {
    updateConfig('components', config.components.map(c =>
      c.id === id ? { ...c, rowSpan, colSpan } : c
    ));
  }, [config.components, updateConfig]);

  // Save dashboard
  const saveDashboard = useMutation(
    async () => {
      const dashboardData = {
        name: config.name,
        description: config.description,
        columns: config.columns,
        components: config.components,
      };

      if (dashboard?.id) {
        return dashboardsService.update(dashboard.id, dashboardData);
      }
      return dashboardsService.create(dashboardData);
    },
    {
      onSuccess: () => {
        toast.success('Dashboard saved');
        onSave?.();
      },
      onError: (err) => toast.error(err.message),
    }
  );

  return (
    <div className="dashboard-builder" style={{ display: 'flex', flexDirection: 'column', height: '90vh' }}>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        padding: '1rem',
        borderBottom: '1px solid var(--border-color)',
        background: 'var(--bg-primary)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Input
            value={config.name}
            onChange={(e) => updateConfig('name', e.target.value)}
            style={{ fontSize: '1.25rem', fontWeight: 600, border: 'none', padding: 0, width: 300 }}
            placeholder="Dashboard Name"
          />
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button 
            variant="secondary" 
            onClick={() => setShowComponentPanel(!showComponentPanel)}
          >
            <Icon name={showComponentPanel ? 'eye' : 'eyeOff'} /> 
            {showComponentPanel ? 'Hide' : 'Show'} Panel
          </Button>
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
          <Button onClick={() => saveDashboard.mutate()} loading={saveDashboard.loading}>
            <Icon name="check" /> Save Dashboard
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left Panel - Component Library */}
        {showComponentPanel && (
          <div style={{ 
            width: 280, 
            borderRight: '1px solid var(--border-color)', 
            overflow: 'auto',
            background: 'var(--bg-secondary)',
            padding: '1rem',
          }}>
            <Button onClick={() => setShowAddModal(true)} style={{ width: '100%', marginBottom: '1rem' }}>
              <Icon name="plus" /> Add Component
            </Button>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
                Components ({config.components.length})
              </label>
              {config.components.map((comp) => (
                <div
                  key={comp.id}
                  onClick={() => setSelectedComponent(comp)}
                  style={{
                    padding: '0.75rem',
                    background: selectedComponent?.id === comp.id ? 'var(--primary-light)' : 'var(--bg-primary)',
                    border: `1px solid ${selectedComponent?.id === comp.id ? 'var(--primary)' : 'var(--border-color)'}`,
                    borderRadius: 'var(--radius-md)',
                    marginBottom: '0.5rem',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Icon name={getComponentIcon(comp.type)} size={16} />
                    <span style={{ fontSize: '0.8125rem', fontWeight: 500 }}>{comp.title}</span>
                  </div>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                    {comp.rowSpan}×{comp.colSpan} • {comp.type}
                  </div>
                </div>
              ))}
            </div>

            {/* Selected Component Settings */}
            {selectedComponent && (
              <ComponentSettings
                component={selectedComponent}
                onUpdate={(updates) => updateComponent(selectedComponent.id, updates)}
                onRemove={() => removeComponent(selectedComponent.id)}
                availableReports={availableReports}
              />
            )}
          </div>
        )}

        {/* Canvas - Grid Layout */}
        <div style={{ flex: 1, overflow: 'auto', padding: '1rem', background: 'var(--bg-tertiary)' }}>
          <DashboardCanvas
            components={config.components}
            columns={config.columns}
            selectedComponent={selectedComponent}
            onSelectComponent={setSelectedComponent}
            onMoveComponent={moveComponent}
            onResizeComponent={resizeComponent}
          />
        </div>
      </div>

      {/* Add Component Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Component"
        size="lg"
      >
        <ComponentPicker onSelect={addComponent} availableReports={availableReports} />
      </Modal>
    </div>
  );
};

// ============================================================================
// DASHBOARD CANVAS
// ============================================================================

const DashboardCanvas = ({ 
  components, 
  columns, 
  selectedComponent, 
  onSelectComponent,
  onMoveComponent,
  onResizeComponent,
}) => {
  const cellSize = 80;
  const gap = 12;
  const gridWidth = columns * cellSize + (columns - 1) * gap;
  
  // Calculate rows needed
  const maxRow = components.reduce((max, c) => Math.max(max, c.row + c.rowSpan), 4);

  return (
    <div 
      style={{ 
        position: 'relative',
        width: gridWidth,
        minHeight: maxRow * cellSize + (maxRow - 1) * gap,
        margin: '0 auto',
      }}
    >
      {/* Grid background */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: `
          linear-gradient(var(--border-color) 1px, transparent 1px),
          linear-gradient(90deg, var(--border-color) 1px, transparent 1px)
        `,
        backgroundSize: `${cellSize + gap}px ${cellSize + gap}px`,
        opacity: 0.3,
      }} />

      {/* Components */}
      {components.map((component) => (
        <DashboardComponent
          key={component.id}
          component={component}
          cellSize={cellSize}
          gap={gap}
          isSelected={selectedComponent?.id === component.id}
          onClick={() => onSelectComponent(component)}
        />
      ))}

      {/* Empty state */}
      {components.length === 0 && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
          color: 'var(--text-muted)',
        }}>
          <Icon name="pieChart" size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
          <p>Click "Add Component" to start building your dashboard</p>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// DASHBOARD COMPONENT
// ============================================================================

const DashboardComponent = ({ component, cellSize, gap, isSelected, onClick }) => {
  const width = component.colSpan * cellSize + (component.colSpan - 1) * gap;
  const height = component.rowSpan * cellSize + (component.rowSpan - 1) * gap;
  const left = component.col * (cellSize + gap);
  const top = component.row * (cellSize + gap);

  return (
    <div
      onClick={onClick}
      style={{
        position: 'absolute',
        left,
        top,
        width,
        height,
        background: 'var(--bg-primary)',
        borderRadius: 'var(--radius-lg)',
        border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--border-color)'}`,
        boxShadow: isSelected ? '0 0 0 4px var(--primary-light)' : 'var(--shadow-sm)',
        cursor: 'pointer',
        overflow: 'hidden',
        transition: 'border-color 0.15s, box-shadow 0.15s',
      }}
    >
      {/* Component Header */}
      <div style={{
        padding: '0.5rem 0.75rem',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'var(--bg-secondary)',
      }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>{component.title}</span>
        <Icon name={getComponentIcon(component.type)} size={14} style={{ color: 'var(--text-muted)' }} />
      </div>

      {/* Component Content */}
      <div style={{ padding: '0.5rem', height: 'calc(100% - 40px)', overflow: 'hidden' }}>
        <ComponentPreview component={component} />
      </div>
    </div>
  );
};

// ============================================================================
// COMPONENT PREVIEW
// ============================================================================

const ComponentPreview = ({ component }) => {
  const mockData = getMockDataForComponent(component);

  switch (component.type) {
    case 'metric':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--primary)' }}>
            {component.format === 'currency' ? '$' : ''}{mockData.value}{component.format === 'percent' ? '%' : ''}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{component.subtitle}</div>
        </div>
      );

    case 'bar_chart':
      return <BarChart data={mockData} height={component.rowSpan * 60} showValues={false} />;

    case 'line_chart':
      return <LineChart data={mockData} height={component.rowSpan * 60} series={[{ key: 'value', name: 'Value' }]} />;

    case 'pie_chart':
      return <PieChart data={mockData} height={component.rowSpan * 60} showLegend={false} />;

    case 'donut_chart':
      return <PieChart data={mockData} height={component.rowSpan * 60} donut showLegend={false} />;

    case 'gauge':
      return <GaugeChart value={mockData.value} max={mockData.max} height={component.rowSpan * 60} />;

    case 'funnel':
      return <FunnelChart data={mockData} height={component.rowSpan * 60} />;

    case 'table':
      return (
        <div style={{ fontSize: '0.6875rem', overflow: 'auto', height: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {mockData.columns?.map((col, i) => (
                  <th key={i} style={{ textAlign: 'left', padding: '0.25rem', borderBottom: '1px solid var(--border-color)' }}>
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {mockData.rows?.slice(0, 5).map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j} style={{ padding: '0.25rem', borderBottom: '1px solid var(--border-color)' }}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case 'list':
      return (
        <div style={{ fontSize: '0.75rem' }}>
          {mockData.items?.slice(0, 5).map((item, i) => (
            <div key={i} style={{ padding: '0.25rem 0', borderBottom: '1px solid var(--border-color)' }}>
              {item}
            </div>
          ))}
        </div>
      );

    default:
      return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
          <Icon name="pieChart" size={24} style={{ opacity: 0.3 }} />
        </div>
      );
  }
};

// ============================================================================
// COMPONENT PICKER
// ============================================================================

const ComponentPicker = ({ onSelect, availableReports }) => {
  const [activeTab, setActiveTab] = useState('charts');

  const componentTypes = {
    charts: [
      { type: 'bar_chart', title: 'Bar Chart', icon: 'barChart', defaultRowSpan: 3, defaultColSpan: 4 },
      { type: 'line_chart', title: 'Line Chart', icon: 'activity', defaultRowSpan: 3, defaultColSpan: 4 },
      { type: 'pie_chart', title: 'Pie Chart', icon: 'pieChart', defaultRowSpan: 3, defaultColSpan: 3 },
      { type: 'donut_chart', title: 'Donut Chart', icon: 'target', defaultRowSpan: 3, defaultColSpan: 3 },
      { type: 'gauge', title: 'Gauge', icon: 'activity', defaultRowSpan: 2, defaultColSpan: 2 },
      { type: 'funnel', title: 'Funnel', icon: 'filter', defaultRowSpan: 4, defaultColSpan: 4 },
    ],
    metrics: [
      { type: 'metric', title: 'Single Metric', icon: 'trendingUp', defaultRowSpan: 2, defaultColSpan: 2 },
      { type: 'metric_with_trend', title: 'Metric with Trend', icon: 'activity', defaultRowSpan: 2, defaultColSpan: 3 },
    ],
    tables: [
      { type: 'table', title: 'Data Table', icon: 'menu', defaultRowSpan: 4, defaultColSpan: 6 },
      { type: 'list', title: 'Record List', icon: 'list', defaultRowSpan: 4, defaultColSpan: 4 },
    ],
  };

  return (
    <div>
      <Tabs
        tabs={[
          { key: 'charts', label: 'Charts' },
          { key: 'metrics', label: 'Metrics' },
          { key: 'tables', label: 'Tables' },
          { key: 'reports', label: 'From Report' },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      <div style={{ padding: '1rem 0' }}>
        {activeTab !== 'reports' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
            {componentTypes[activeTab]?.map((comp) => (
              <div
                key={comp.type}
                onClick={() => onSelect({ ...comp, title: comp.title })}
                style={{
                  padding: '1rem',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-lg)',
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'all 0.15s',
                }}
                onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
                onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
              >
                <div style={{
                  width: 40,
                  height: 40,
                  background: 'var(--primary-light)',
                  borderRadius: 'var(--radius-lg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 0.5rem',
                  color: 'var(--primary)',
                }}>
                  <Icon name={comp.icon} size={20} />
                </div>
                <div style={{ fontSize: '0.8125rem', fontWeight: 500 }}>{comp.title}</div>
                <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
                  {comp.defaultRowSpan}×{comp.defaultColSpan}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div>
            {availableReports.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                <p>No reports available. Create a report first.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {availableReports.map((report) => (
                  <div
                    key={report.id}
                    onClick={() => onSelect({
                      type: 'report',
                      title: report.name,
                      reportId: report.id,
                      defaultRowSpan: 3,
                      defaultColSpan: 4,
                    })}
                    style={{
                      padding: '0.75rem',
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                    }}
                  >
                    <Icon name="barChart" />
                    <div>
                      <div style={{ fontWeight: 500 }}>{report.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {report.object_type} • {report.report_type}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// COMPONENT SETTINGS
// ============================================================================

const ComponentSettings = ({ component, onUpdate, onRemove, availableReports }) => {
  return (
    <div style={{ 
      background: 'var(--bg-primary)', 
      border: '1px solid var(--border-color)',
      borderRadius: 'var(--radius-lg)',
      padding: '1rem',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Component Settings</span>
        <Button variant="ghost" size="sm" onClick={onRemove}>
          <Icon name="trash" size={14} />
        </Button>
      </div>

      <Input
        label="Title"
        value={component.title}
        onChange={(e) => onUpdate({ title: e.target.value })}
        style={{ marginBottom: '0.75rem' }}
      />

      <div className="grid-2" style={{ gap: '0.5rem', marginBottom: '0.75rem' }}>
        <Input
          label="Width (cols)"
          type="number"
          min={1}
          max={12}
          value={component.colSpan}
          onChange={(e) => onUpdate({ colSpan: parseInt(e.target.value) || 1 })}
        />
        <Input
          label="Height (rows)"
          type="number"
          min={1}
          max={8}
          value={component.rowSpan}
          onChange={(e) => onUpdate({ rowSpan: parseInt(e.target.value) || 1 })}
        />
      </div>

      <div className="grid-2" style={{ gap: '0.5rem', marginBottom: '0.75rem' }}>
        <Input
          label="Column"
          type="number"
          min={0}
          max={11}
          value={component.col}
          onChange={(e) => onUpdate({ col: parseInt(e.target.value) || 0 })}
        />
        <Input
          label="Row"
          type="number"
          min={0}
          value={component.row}
          onChange={(e) => onUpdate({ row: parseInt(e.target.value) || 0 })}
        />
      </div>

      {component.type === 'metric' && (
        <>
          <Input
            label="Subtitle"
            value={component.subtitle || ''}
            onChange={(e) => onUpdate({ subtitle: e.target.value })}
            style={{ marginBottom: '0.75rem' }}
          />
          <Select
            label="Format"
            value={component.format || 'number'}
            onChange={(e) => onUpdate({ format: e.target.value })}
            options={[
              { value: 'number', label: 'Number' },
              { value: 'currency', label: 'Currency' },
              { value: 'percent', label: 'Percent' },
            ]}
          />
        </>
      )}

      {['bar_chart', 'line_chart', 'pie_chart', 'donut_chart'].includes(component.type) && (
        <Select
          label="Data Source"
          value={component.reportId || ''}
          onChange={(e) => onUpdate({ reportId: e.target.value })}
          options={[
            { value: '', label: 'Sample Data' },
            ...availableReports.map(r => ({ value: r.id, label: r.name }))
          ]}
        />
      )}
    </div>
  );
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getComponentIcon(type) {
  const icons = {
    bar_chart: 'barChart',
    line_chart: 'activity',
    pie_chart: 'pieChart',
    donut_chart: 'target',
    gauge: 'activity',
    funnel: 'filter',
    metric: 'trendingUp',
    metric_with_trend: 'activity',
    table: 'menu',
    list: 'list',
    report: 'barChart',
  };
  return icons[type] || 'pieChart';
}

function getMockDataForComponent(component) {
  switch (component.type) {
    case 'metric':
    case 'metric_with_trend':
      return { value: 42, trend: [10, 15, 12, 18, 22, 30, 42] };

    case 'gauge':
      return { value: 75, max: 100 };

    case 'bar_chart':
    case 'line_chart':
      return [
        { label: 'Jan', value: 120 },
        { label: 'Feb', value: 180 },
        { label: 'Mar', value: 150 },
        { label: 'Apr', value: 220 },
        { label: 'May', value: 190 },
      ];

    case 'pie_chart':
    case 'donut_chart':
      return [
        { label: 'Sales', value: 45 },
        { label: 'Marketing', value: 25 },
        { label: 'Engineering', value: 20 },
        { label: 'Support', value: 10 },
      ];

    case 'funnel':
      return [
        { label: 'Leads', value: 1000 },
        { label: 'Qualified', value: 600 },
        { label: 'Proposals', value: 300 },
        { label: 'Closed', value: 120 },
      ];

    case 'table':
      return {
        columns: ['Name', 'Amount', 'Stage'],
        rows: [
          ['Acme Corp', '$150K', 'Negotiation'],
          ['TechStart', '$85K', 'Proposal'],
          ['Global Inc', '$200K', 'Discovery'],
        ],
      };

    case 'list':
      return {
        items: ['Task: Follow up call', 'Task: Send proposal', 'Task: Review contract', 'Task: Schedule demo'],
      };

    default:
      return {};
  }
}

export default DashboardBuilder;
