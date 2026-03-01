// ============================================================================
// NEXUS CRM/ERP - FLOW BUILDER
// Visual workflow automation builder with drag-and-drop elements
// ============================================================================

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useToast, useMutation } from '../hooks';
import { flowsService } from '../services/api';
import { 
  Icon, Button, Card, CardHeader, CardBody, Badge, 
  Modal, Input, Select, Textarea, Tabs
} from './ui';

// ============================================================================
// FLOW BUILDER MAIN COMPONENT
// ============================================================================

export const FlowBuilder = ({ 
  flow = null, 
  onSave, 
  onCancel 
}) => {
  const toast = useToast();
  const canvasRef = useRef(null);
  
  // Flow configuration state
  const [config, setConfig] = useState({
    name: flow?.name || 'New Flow',
    description: flow?.description || '',
    type: flow?.type || 'Record-Triggered Flow',
    object: flow?.object_type || 'Account',
    triggerType: flow?.trigger_type || 'Create',
    elements: flow?.elements ? JSON.parse(flow.elements) : [],
    connectors: flow?.connectors ? JSON.parse(flow.connectors) : [],
  });

  // UI State
  const [selectedElement, setSelectedElement] = useState(null);
  const [showElementPanel, setShowElementPanel] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  // Update config
  const updateConfig = useCallback((key, value) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  }, []);

  // Add element
  const addElement = useCallback((elementConfig) => {
    const newElement = {
      id: `elem-${Date.now()}`,
      x: 400,
      y: 100 + config.elements.length * 120,
      ...elementConfig,
    };
    updateConfig('elements', [...config.elements, newElement]);
    setShowAddModal(false);
    setSelectedElement(newElement);
  }, [config.elements, updateConfig]);

  // Update element
  const updateElement = useCallback((id, updates) => {
    updateConfig('elements', config.elements.map(e => 
      e.id === id ? { ...e, ...updates } : e
    ));
    if (selectedElement?.id === id) {
      setSelectedElement(prev => ({ ...prev, ...updates }));
    }
  }, [config.elements, selectedElement, updateConfig]);

  // Remove element
  const removeElement = useCallback((id) => {
    updateConfig('elements', config.elements.filter(e => e.id !== id));
    updateConfig('connectors', config.connectors.filter(c => c.source !== id && c.target !== id));
    if (selectedElement?.id === id) {
      setSelectedElement(null);
    }
  }, [config.elements, config.connectors, selectedElement, updateConfig]);

  // Add connector
  const addConnector = useCallback((sourceId, targetId, label = '') => {
    const newConnector = {
      id: `conn-${Date.now()}`,
      source: sourceId,
      target: targetId,
      label,
    };
    updateConfig('connectors', [...config.connectors, newConnector]);
  }, [config.connectors, updateConfig]);

  // Remove connector
  const removeConnector = useCallback((id) => {
    updateConfig('connectors', config.connectors.filter(c => c.id !== id));
  }, [config.connectors, updateConfig]);

  // Move element
  const moveElement = useCallback((id, x, y) => {
    updateConfig('elements', config.elements.map(e =>
      e.id === id ? { ...e, x, y } : e
    ));
  }, [config.elements, updateConfig]);

  // Save flow
  const saveFlow = useMutation(
    async () => {
      const flowData = {
        name: config.name,
        description: config.description,
        type: config.type,
        object_type: config.object,
        trigger_type: config.triggerType,
        elements: JSON.stringify(config.elements),
        connectors: JSON.stringify(config.connectors),
      };

      if (flow?.id) {
        return flowsService.update(flow.id, flowData);
      }
      return flowsService.create(flowData);
    },
    {
      onSuccess: () => {
        toast.success('Flow saved');
        onSave?.();
      },
      onError: (err) => toast.error(err.message),
    }
  );

  return (
    <div className="flow-builder" style={{ display: 'flex', flexDirection: 'column', height: '90vh' }}>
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
            placeholder="Flow Name"
          />
          <Badge variant={flow?.is_active ? 'success' : 'gray'}>
            {flow?.is_active ? 'Active' : 'Draft'}
          </Badge>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button variant="secondary" onClick={() => setShowElementPanel(!showElementPanel)}>
            <Icon name={showElementPanel ? 'eye' : 'eyeOff'} />
          </Button>
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
          <Button variant="secondary" onClick={() => toast.info('Debug mode coming soon')}>
            <Icon name="play" /> Debug
          </Button>
          <Button onClick={() => saveFlow.mutate()} loading={saveFlow.loading}>
            <Icon name="check" /> Save
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left Panel - Element Library */}
        {showElementPanel && (
          <div style={{ 
            width: 280, 
            borderRight: '1px solid var(--border-color)', 
            overflow: 'auto',
            background: 'var(--bg-secondary)',
          }}>
            {/* Flow Settings */}
            <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
                Flow Type
              </label>
              <Select
                value={config.type}
                onChange={(e) => updateConfig('type', e.target.value)}
                options={[
                  'Record-Triggered Flow',
                  'Screen Flow',
                  'Schedule-Triggered Flow',
                  'Platform Event-Triggered Flow',
                  'Autolaunched Flow',
                ]}
              />
            </div>

            {config.type === 'Record-Triggered Flow' && (
              <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                <Select
                  label="Object"
                  value={config.object}
                  onChange={(e) => updateConfig('object', e.target.value)}
                  options={['Account', 'Contact', 'Lead', 'Opportunity', 'Case', 'Task']}
                  style={{ marginBottom: '0.5rem' }}
                />
                <Select
                  label="Trigger"
                  value={config.triggerType}
                  onChange={(e) => updateConfig('triggerType', e.target.value)}
                  options={['Create', 'Update', 'Create or Update', 'Delete']}
                />
              </div>
            )}

            {/* Elements */}
            <div style={{ padding: '1rem' }}>
              <Button onClick={() => setShowAddModal(true)} style={{ width: '100%', marginBottom: '1rem' }}>
                <Icon name="plus" /> Add Element
              </Button>

              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
                Flow Elements ({config.elements.length})
              </label>
              {config.elements.map((elem) => (
                <div
                  key={elem.id}
                  onClick={() => setSelectedElement(elem)}
                  style={{
                    padding: '0.5rem 0.75rem',
                    background: selectedElement?.id === elem.id ? 'var(--primary-light)' : 'var(--bg-primary)',
                    border: `1px solid ${selectedElement?.id === elem.id ? 'var(--primary)' : 'var(--border-color)'}`,
                    borderRadius: 'var(--radius-md)',
                    marginBottom: '0.5rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <Icon name={getElementIcon(elem.type)} size={16} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.8125rem', fontWeight: 500 }}>{elem.label}</div>
                    <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>{elem.type}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Selected Element Settings */}
            {selectedElement && (
              <div style={{ padding: '1rem', borderTop: '1px solid var(--border-color)' }}>
                <ElementSettings
                  element={selectedElement}
                  onUpdate={(updates) => updateElement(selectedElement.id, updates)}
                  onRemove={() => removeElement(selectedElement.id)}
                  allElements={config.elements}
                  connectors={config.connectors}
                  onAddConnector={addConnector}
                  onRemoveConnector={removeConnector}
                />
              </div>
            )}
          </div>
        )}

        {/* Canvas */}
        <div 
          ref={canvasRef}
          style={{ 
            flex: 1, 
            overflow: 'auto', 
            background: 'var(--bg-tertiary)',
            backgroundImage: 'radial-gradient(circle, var(--border-color) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
            position: 'relative',
          }}
        >
          <FlowCanvas
            elements={config.elements}
            connectors={config.connectors}
            selectedElement={selectedElement}
            onSelectElement={setSelectedElement}
            onMoveElement={moveElement}
            zoom={zoom}
            pan={pan}
          />
        </div>
      </div>

      {/* Zoom Controls */}
      <div style={{
        position: 'absolute',
        bottom: 20,
        right: 20,
        display: 'flex',
        gap: '0.25rem',
        background: 'var(--bg-primary)',
        borderRadius: 'var(--radius-lg)',
        padding: '0.25rem',
        boxShadow: 'var(--shadow-md)',
      }}>
        <Button variant="ghost" size="sm" onClick={() => setZoom(z => Math.max(0.5, z - 0.1))}>
          <Icon name="minus" size={14} />
        </Button>
        <span style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>{Math.round(zoom * 100)}%</span>
        <Button variant="ghost" size="sm" onClick={() => setZoom(z => Math.min(2, z + 0.1))}>
          <Icon name="plus" size={14} />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setZoom(1)}>
          <Icon name="maximize" size={14} />
        </Button>
      </div>

      {/* Add Element Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Flow Element"
        size="lg"
      >
        <ElementPicker onSelect={addElement} />
      </Modal>
    </div>
  );
};

// ============================================================================
// FLOW CANVAS
// ============================================================================

const FlowCanvas = ({ 
  elements, 
  connectors, 
  selectedElement, 
  onSelectElement, 
  onMoveElement,
  zoom,
  pan,
}) => {
  const [dragging, setDragging] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const handleMouseDown = useCallback((e, element) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setDragging(element.id);
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    onSelectElement(element);
  }, [onSelectElement]);

  const handleMouseMove = useCallback((e) => {
    if (!dragging) return;
    
    const canvas = e.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left - dragOffset.x) / zoom;
    const y = (e.clientY - rect.top - dragOffset.y) / zoom;
    
    onMoveElement(dragging, Math.max(0, x), Math.max(0, y));
  }, [dragging, dragOffset, zoom, onMoveElement]);

  const handleMouseUp = useCallback(() => {
    setDragging(null);
  }, []);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        minWidth: 2000,
        minHeight: 1500,
        transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`,
        transformOrigin: '0 0',
        position: 'relative',
      }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Start Node */}
      <div
        style={{
          position: 'absolute',
          left: 400,
          top: 20,
          width: 60,
          height: 60,
          borderRadius: '50%',
          background: 'var(--success)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontWeight: 600,
          fontSize: '0.75rem',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        START
      </div>

      {/* Connectors (SVG) */}
      <svg
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      >
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill="var(--primary)" />
          </marker>
        </defs>

        {/* Connection from Start to first element */}
        {elements.length > 0 && (
          <line
            x1={430}
            y1={80}
            x2={elements[0].x + 100}
            y2={elements[0].y}
            stroke="var(--primary)"
            strokeWidth={2}
            markerEnd="url(#arrowhead)"
          />
        )}

        {/* Element connectors */}
        {connectors.map((conn) => {
          const source = elements.find(e => e.id === conn.source);
          const target = elements.find(e => e.id === conn.target);
          if (!source || !target) return null;

          return (
            <g key={conn.id}>
              <line
                x1={source.x + 100}
                y1={source.y + 50}
                x2={target.x + 100}
                y2={target.y}
                stroke="var(--primary)"
                strokeWidth={2}
                markerEnd="url(#arrowhead)"
              />
              {conn.label && (
                <text
                  x={(source.x + target.x) / 2 + 100}
                  y={(source.y + target.y) / 2 + 25}
                  fill="var(--text-secondary)"
                  fontSize="11"
                  textAnchor="middle"
                >
                  {conn.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Elements */}
      {elements.map((element) => (
        <FlowElement
          key={element.id}
          element={element}
          isSelected={selectedElement?.id === element.id}
          onMouseDown={(e) => handleMouseDown(e, element)}
          isDragging={dragging === element.id}
        />
      ))}
    </div>
  );
};

// ============================================================================
// FLOW ELEMENT
// ============================================================================

const FlowElement = ({ element, isSelected, onMouseDown, isDragging }) => {
  const colors = {
    Assignment: '#6366f1',
    Decision: '#f59e0b',
    Loop: '#8b5cf6',
    'Get Records': '#3b82f6',
    'Create Records': '#10b981',
    'Update Records': '#14b8a6',
    'Delete Records': '#ef4444',
    Action: '#ec4899',
    Subflow: '#6366f1',
    Screen: '#f97316',
  };

  const color = colors[element.type] || '#6b7280';

  return (
    <div
      onMouseDown={onMouseDown}
      style={{
        position: 'absolute',
        left: element.x,
        top: element.y,
        width: 200,
        minHeight: 50,
        background: 'var(--bg-primary)',
        borderRadius: 'var(--radius-lg)',
        border: `2px solid ${isSelected ? 'var(--primary)' : color}`,
        boxShadow: isSelected ? '0 0 0 4px var(--primary-light)' : 'var(--shadow-md)',
        cursor: isDragging ? 'grabbing' : 'grab',
        userSelect: 'none',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div style={{
        padding: '0.5rem 0.75rem',
        background: color,
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
      }}>
        <Icon name={getElementIcon(element.type)} size={16} />
        <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>{element.type}</span>
      </div>

      {/* Content */}
      <div style={{ padding: '0.5rem 0.75rem' }}>
        <div style={{ fontSize: '0.8125rem', fontWeight: 500 }}>{element.label}</div>
        {element.description && (
          <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            {element.description}
          </div>
        )}
      </div>

      {/* Connection points */}
      <div
        style={{
          position: 'absolute',
          bottom: -6,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 12,
          height: 12,
          borderRadius: '50%',
          background: 'var(--bg-primary)',
          border: '2px solid var(--primary)',
        }}
      />
    </div>
  );
};

// ============================================================================
// ELEMENT PICKER
// ============================================================================

const ElementPicker = ({ onSelect }) => {
  const [activeTab, setActiveTab] = useState('data');

  const elementTypes = {
    data: [
      { type: 'Get Records', label: 'Get Records', icon: 'database', description: 'Query records from database' },
      { type: 'Create Records', label: 'Create Records', icon: 'plus', description: 'Create new records' },
      { type: 'Update Records', label: 'Update Records', icon: 'edit', description: 'Update existing records' },
      { type: 'Delete Records', label: 'Delete Records', icon: 'trash', description: 'Delete records' },
    ],
    logic: [
      { type: 'Assignment', label: 'Assignment', icon: 'edit', description: 'Set variable values' },
      { type: 'Decision', label: 'Decision', icon: 'gitBranch', description: 'Branch based on conditions' },
      { type: 'Loop', label: 'Loop', icon: 'repeat', description: 'Iterate over collection' },
    ],
    interaction: [
      { type: 'Screen', label: 'Screen', icon: 'monitor', description: 'Display screen to user' },
      { type: 'Action', label: 'Action', icon: 'zap', description: 'Call apex or flow action' },
      { type: 'Subflow', label: 'Subflow', icon: 'workflow', description: 'Call another flow' },
    ],
  };

  return (
    <div>
      <Tabs
        tabs={[
          { key: 'data', label: 'Data' },
          { key: 'logic', label: 'Logic' },
          { key: 'interaction', label: 'Interaction' },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      <div style={{ padding: '1rem 0' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {elementTypes[activeTab]?.map((elem) => (
            <div
              key={elem.type}
              onClick={() => onSelect({ ...elem })}
              style={{
                padding: '1rem',
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-lg)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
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
                color: 'var(--primary)',
              }}>
                <Icon name={elem.icon} size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 500 }}>{elem.label}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {elem.description}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// ELEMENT SETTINGS
// ============================================================================

const ElementSettings = ({ 
  element, 
  onUpdate, 
  onRemove, 
  allElements,
  connectors,
  onAddConnector,
  onRemoveConnector,
}) => {
  const otherElements = allElements.filter(e => e.id !== element.id);
  const outgoingConnectors = connectors.filter(c => c.source === element.id);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Element Settings</span>
        <Button variant="ghost" size="sm" onClick={onRemove}>
          <Icon name="trash" size={14} />
        </Button>
      </div>

      <Input
        label="Label"
        value={element.label}
        onChange={(e) => onUpdate({ label: e.target.value })}
        style={{ marginBottom: '0.75rem' }}
      />

      <Textarea
        label="Description"
        value={element.description || ''}
        onChange={(e) => onUpdate({ description: e.target.value })}
        rows={2}
        style={{ marginBottom: '0.75rem' }}
      />

      {/* Connections */}
      <div style={{ marginTop: '1rem' }}>
        <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
          Connections
        </label>
        {outgoingConnectors.map(conn => {
          const target = allElements.find(e => e.id === conn.target);
          return (
            <div key={conn.id} style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.5rem',
              background: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-md)',
              marginBottom: '0.25rem',
            }}>
              <span style={{ fontSize: '0.75rem' }}>→ {target?.label}</span>
              <Button variant="ghost" size="sm" onClick={() => onRemoveConnector(conn.id)}>
                <Icon name="x" size={12} />
              </Button>
            </div>
          );
        })}
        {otherElements.length > 0 && (
          <Select
            placeholder="Connect to..."
            onChange={(e) => {
              if (e.target.value) {
                onAddConnector(element.id, e.target.value);
                e.target.value = '';
              }
            }}
            options={[
              { value: '', label: 'Select element...' },
              ...otherElements
                .filter(e => !outgoingConnectors.find(c => c.target === e.id))
                .map(e => ({ value: e.id, label: e.label }))
            ]}
          />
        )}
      </div>
    </div>
  );
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getElementIcon(type) {
  const icons = {
    'Get Records': 'database',
    'Create Records': 'plus',
    'Update Records': 'edit',
    'Delete Records': 'trash',
    'Assignment': 'edit',
    'Decision': 'gitBranch',
    'Loop': 'repeat',
    'Screen': 'monitor',
    'Action': 'zap',
    'Subflow': 'workflow',
  };
  return icons[type] || 'zap';
}

export default FlowBuilder;
