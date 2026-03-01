// ============================================================================
// NEXUS CRM/ERP - FLOWS (AUTOMATION) PAGE
// Workflow automation management with visual flow builder
// ============================================================================

import React, { useState } from 'react';
import { useQuery, useModal, useToast, useMutation } from '../hooks';
import { flowsService } from '../services/api';
import { 
  Icon, Button, Card, CardHeader, CardBody, Badge, 
  Spinner, EmptyState, Modal, Input, Select, Tabs
} from '../components/ui';
import { FlowBuilder } from '../components/FlowBuilder';

const FlowsPage = () => {
  const toast = useToast();
  const [selectedFlow, setSelectedFlow] = useState(null);
  const [builderMode, setBuilderMode] = useState(false);
  const [editingFlow, setEditingFlow] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const createModal = useModal();

  const { data, loading, refetch } = useQuery(() => flowsService.list(), []);
  const flows = data?.data || [];

  // Filter flows by type
  const filteredFlows = flows.filter(f => {
    if (activeTab === 'all') return true;
    if (activeTab === 'active') return f.is_active;
    if (activeTab === 'inactive') return !f.is_active;
    return f.type === activeTab;
  });

  // Activate/Deactivate flow
  const toggleActivation = useMutation(
    async (flow) => {
      if (flow.is_active) {
        return flowsService.deactivate(flow.id);
      }
      return flowsService.activate(flow.id);
    },
    {
      onSuccess: (_, flow) => {
        toast.success(`Flow ${flow.is_active ? 'deactivated' : 'activated'}`);
        refetch();
      },
      onError: (err) => toast.error(err.message),
    }
  );

  // If in builder mode, show the FlowBuilder
  if (builderMode) {
    return (
      <FlowBuilder
        flow={editingFlow}
        onSave={() => {
          setBuilderMode(false);
          setEditingFlow(null);
          refetch();
        }}
        onCancel={() => {
          setBuilderMode(false);
          setEditingFlow(null);
        }}
      />
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1><Icon name="workflow" /> Flows</h1>
          <p>Automate your business processes</p>
        </div>
        <Button onClick={() => setBuilderMode(true)}>
          <Icon name="plus" /> New Flow
        </Button>
      </div>

      {/* Tabs */}
      <Tabs
        tabs={[
          { key: 'all', label: 'All Flows', count: flows.length },
          { key: 'active', label: 'Active', count: flows.filter(f => f.is_active).length },
          { key: 'inactive', label: 'Inactive', count: flows.filter(f => !f.is_active).length },
          { key: 'Record-Triggered Flow', label: 'Record-Triggered' },
          { key: 'Screen Flow', label: 'Screen Flows' },
          { key: 'Schedule-Triggered Flow', label: 'Scheduled' },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
          <Spinner />
        </div>
      ) : filteredFlows.length === 0 ? (
        <EmptyState
          icon="workflow"
          title="No flows found"
          description={activeTab === 'all' 
            ? "Create your first automation flow"
            : `No ${activeTab} flows`
          }
          action={
            activeTab === 'all' && (
              <Button onClick={() => setBuilderMode(true)}>
                <Icon name="plus" /> Create Flow
              </Button>
            )
          }
        />
      ) : (
        <div className="grid-3" style={{ gap: '1rem', marginTop: '1rem' }}>
          {filteredFlows.map((flow) => (
            <FlowCard
              key={flow.id}
              flow={flow}
              onEdit={() => {
                setEditingFlow(flow);
                setBuilderMode(true);
              }}
              onToggleActive={() => toggleActivation.mutate(flow)}
              onRun={() => {
                toast.info(`Running flow: ${flow.name}`);
                flowsService.run(flow.id).then(() => {
                  toast.success('Flow completed');
                });
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// FLOW CARD
// ============================================================================

const FlowCard = ({ flow, onEdit, onToggleActive, onRun }) => {
  const typeColors = {
    'Record-Triggered Flow': 'primary',
    'Screen Flow': 'warning',
    'Schedule-Triggered Flow': 'info',
    'Platform Event-Triggered Flow': 'danger',
    'Autolaunched Flow': 'success',
  };

  return (
    <Card style={{ cursor: 'pointer' }} onClick={onEdit}>
      <CardBody>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <div style={{
            width: 40,
            height: 40,
            borderRadius: 'var(--radius-lg)',
            background: flow.is_active ? 'var(--success-light)' : 'var(--bg-tertiary)',
            color: flow.is_active ? 'var(--success)' : 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Icon name="workflow" />
          </div>
          <Badge variant={flow.is_active ? 'success' : 'gray'}>
            {flow.is_active ? 'Active' : 'Inactive'}
          </Badge>
        </div>

        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.25rem' }}>
          {flow.name}
        </h3>
        
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <Badge variant={typeColors[flow.type] || 'gray'} style={{ fontSize: '0.6875rem' }}>
            {flow.type}
          </Badge>
          {flow.object_type && (
            <Badge variant="gray" style={{ fontSize: '0.6875rem' }}>
              {flow.object_type}
            </Badge>
          )}
        </div>

        {flow.description && (
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
            {flow.description}
          </p>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            v{flow.version || 1} • {flow.run_count || 0} runs
          </span>
          <div style={{ display: 'flex', gap: '0.25rem' }} onClick={e => e.stopPropagation()}>
            <Button 
              size="sm" 
              variant="ghost"
              onClick={onToggleActive}
              title={flow.is_active ? 'Deactivate' : 'Activate'}
            >
              <Icon name={flow.is_active ? 'pause' : 'play'} size={14} />
            </Button>
            {flow.type === 'Screen Flow' && (
              <Button size="sm" variant="ghost" onClick={onRun} title="Run">
                <Icon name="play" size={14} />
              </Button>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  );
};

export default FlowsPage;
