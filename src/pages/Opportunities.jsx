// ============================================================================
// NEXUS CRM/ERP - OPPORTUNITIES PAGE
// Opportunity management with list and Kanban views
// ============================================================================

import React, { useState } from 'react';
import { RecordList } from '../components/RecordList';
import { RecordDetail } from '../components/RecordDetail';
import { opportunitiesService } from '../services/api';
import { Badge, Avatar, Button, Icon, Card, CardHeader, CardBody } from '../components/ui';
import { useQuery } from '../hooks';

const OpportunitiesPage = () => {
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'kanban'

  const columns = [
    {
      key: 'name',
      label: 'Opportunity',
      primary: true,
      sortable: true,
      render: (value, row) => (
        <div>
          <div style={{ fontWeight: 500 }}>{value}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{row.account_name}</div>
        </div>
      )
    },
    {
      key: 'amount',
      label: 'Amount',
      sortable: true,
      render: (value) => value ? `$${(value / 1000).toFixed(0)}K` : '—'
    },
    {
      key: 'stage',
      label: 'Stage',
      sortable: true,
      render: (value) => <Badge variant={getStageVariant(value)}>{value}</Badge>
    },
    {
      key: 'close_date',
      label: 'Close Date',
      sortable: true,
      render: (value) => value ? new Date(value).toLocaleDateString() : '—'
    },
    {
      key: 'probability',
      label: 'Probability',
      render: (value) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div className="progress" style={{ width: 50, height: 6 }}>
            <div className="progress-bar" style={{ width: `${value || 0}%` }} />
          </div>
          <span style={{ fontSize: '0.75rem' }}>{value}%</span>
        </div>
      )
    },
  ];

  const filters = [
    { key: 'stage', label: 'Stage', options: ['Qualification', 'Needs Analysis', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'] },
    { key: 'type', label: 'Type', options: ['New Business', 'Existing Business', 'Renewal'] },
  ];

  if (selectedRecord) {
    return (
      <RecordDetail
        objectType="Opportunity"
        recordId={selectedRecord.id}
        service={opportunitiesService}
        onBack={() => setSelectedRecord(null)}
        onDelete={() => setSelectedRecord(null)}
        config={{
          includes: ['products', 'contacts', 'quotes'],
          sections: [
            {
              title: 'Opportunity Information',
              fields: [
                { name: 'name', label: 'Opportunity Name' },
                { name: 'amount', label: 'Amount', type: 'currency' },
                { name: 'close_date', label: 'Close Date', type: 'date' },
                { name: 'stage', label: 'Stage' },
                { name: 'probability', label: 'Probability', type: 'percent' },
                { name: 'type', label: 'Type' },
              ]
            },
            {
              title: 'Additional Information',
              fields: ['lead_source', 'next_step', 'description']
            }
          ],
          relatedLists: [
            {
              title: 'Products',
              field: 'products',
              columns: [
                { key: 'product_name', label: 'Product' },
                { key: 'quantity', label: 'Quantity' },
                { key: 'unit_price', label: 'Unit Price' },
                { key: 'total_price', label: 'Total' }
              ]
            },
            {
              title: 'Contact Roles',
              field: 'contacts',
              columns: [
                { key: 'first_name', label: 'First Name' },
                { key: 'last_name', label: 'Last Name' },
                { key: 'role', label: 'Role' }
              ]
            }
          ]
        }}
      />
    );
  }

  if (viewMode === 'kanban') {
    return <OpportunityKanban onSelect={setSelectedRecord} onViewChange={setViewMode} />;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)' }}>
          <Button 
            variant={viewMode === 'list' ? 'primary' : 'ghost'} 
            size="sm"
            onClick={() => setViewMode('list')}
            style={{ borderRadius: 'var(--radius-lg) 0 0 var(--radius-lg)', border: 'none' }}
          >
            List
          </Button>
          <Button 
            variant={viewMode === 'kanban' ? 'primary' : 'ghost'} 
            size="sm"
            onClick={() => setViewMode('kanban')}
            style={{ borderRadius: '0 var(--radius-lg) var(--radius-lg) 0', border: 'none' }}
          >
            Pipeline
          </Button>
        </div>
      </div>
      <RecordList
        objectType="Opportunity"
        title="Opportunities"
        subtitle="Manage your sales pipeline"
        icon="briefcase"
        service={opportunitiesService}
        columns={columns}
        filters={filters}
        onRecordClick={setSelectedRecord}
      />
    </div>
  );
};

// ============================================================================
// KANBAN VIEW
// ============================================================================

const OpportunityKanban = ({ onSelect, onViewChange }) => {
  const { data, loading } = useQuery(() => opportunitiesService.list({ limit: 100 }), []);

  const stages = ['Qualification', 'Needs Analysis', 'Proposal', 'Negotiation'];
  const opportunities = data?.data || [];

  const getOpportunitiesByStage = (stage) => opportunities.filter(o => o.stage === stage);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1><Icon name="briefcase" /> Opportunities Pipeline</h1>
          <p>Drag and drop to update stages</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button variant="secondary" onClick={() => onViewChange('list')}>
            <Icon name="menu" /> List View
          </Button>
          <Button>
            <Icon name="plus" /> New Opportunity
          </Button>
        </div>
      </div>

      <div className="kanban-board">
        {stages.map((stage) => {
          const stageOpps = getOpportunitiesByStage(stage);
          const total = stageOpps.reduce((sum, o) => sum + (o.amount || 0), 0);

          return (
            <div key={stage} className="kanban-column">
              <div className="kanban-header">
                <div>
                  <span className="kanban-title">{stage}</span>
                  <span className="kanban-count">{stageOpps.length}</span>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  ${(total / 1000).toFixed(0)}K
                </span>
              </div>
              
              <div className="kanban-cards">
                {stageOpps.map((opp) => (
                  <div 
                    key={opp.id} 
                    className="kanban-card"
                    onClick={() => onSelect(opp)}
                  >
                    <div style={{ fontWeight: 500, marginBottom: '0.5rem' }}>{opp.name}</div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                      {opp.account_name}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 600, color: 'var(--primary)' }}>
                        ${opp.amount ? (opp.amount / 1000).toFixed(0) + 'K' : '—'}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {opp.close_date ? new Date(opp.close_date).toLocaleDateString() : 'No date'}
                      </span>
                    </div>
                  </div>
                ))}
                {stageOpps.length === 0 && (
                  <div style={{ 
                    padding: '1rem', 
                    textAlign: 'center', 
                    color: 'var(--text-muted)',
                    fontSize: '0.8125rem'
                  }}>
                    No opportunities
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

function getStageVariant(stage) {
  const variants = {
    'Qualification': 'info',
    'Needs Analysis': 'info',
    'Proposal': 'warning',
    'Negotiation': 'primary',
    'Closed Won': 'success',
    'Closed Lost': 'danger',
  };
  return variants[stage] || 'gray';
}

export default OpportunitiesPage;
