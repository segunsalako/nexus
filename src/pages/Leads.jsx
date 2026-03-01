// ============================================================================
// NEXUS CRM/ERP - LEADS PAGE
// ============================================================================

import React, { useState } from 'react';
import { RecordList } from '../components/RecordList';
import { RecordDetail } from '../components/RecordDetail';
import { leadsService } from '../services/api';
import { Badge, Avatar, Button, Icon } from '../components/ui';
import { useToast } from '../hooks';

const LeadsPage = () => {
  const [selectedRecord, setSelectedRecord] = useState(null);
  const toast = useToast();

  const columns = [
    {
      key: 'name',
      label: 'Name',
      primary: true,
      sortable: true,
      render: (_, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Avatar name={`${row.first_name} ${row.last_name}`} size="sm" />
          <div>
            <div style={{ fontWeight: 500 }}>{row.first_name} {row.last_name}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{row.company}</div>
          </div>
        </div>
      )
    },
    { key: 'company', label: 'Company', sortable: true },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => <Badge variant={getStatusVariant(value)}>{value}</Badge>
    },
    { key: 'lead_source', label: 'Source' },
    {
      key: 'rating',
      label: 'Rating',
      render: (value) => value ? <Badge variant={getRatingVariant(value)}>{value}</Badge> : '—'
    },
  ];

  const filters = [
    { key: 'status', label: 'Status', options: ['New', 'Working', 'Nurturing', 'Qualified', 'Unqualified'] },
    { key: 'lead_source', label: 'Source', options: ['Web', 'Referral', 'Trade Show', 'Cold Call', 'Partner', 'Other'] },
    { key: 'rating', label: 'Rating', options: ['Hot', 'Warm', 'Cold'] },
  ];

  const bulkActions = [
    {
      label: 'Convert',
      icon: 'check',
      handler: async (ids) => {
        for (const id of ids) {
          await leadsService.convert(id, { createOpportunity: true });
        }
      },
      successMessage: 'Leads converted successfully'
    },
    {
      label: 'Change Status',
      icon: 'edit',
      handler: async (ids) => {
        toast.info('Status change dialog coming soon');
      }
    },
    {
      label: 'Delete',
      icon: 'trash',
      variant: 'danger',
      handler: async (ids) => {
        await leadsService.bulkDelete(ids);
      },
      successMessage: 'Leads deleted'
    },
  ];

  if (selectedRecord) {
    return (
      <RecordDetail
        objectType="Lead"
        recordId={selectedRecord.id}
        service={leadsService}
        onBack={() => setSelectedRecord(null)}
        onDelete={() => setSelectedRecord(null)}
        config={{
          sections: [
            {
              title: 'Lead Information',
              fields: ['first_name', 'last_name', 'company', 'title', 'email', 'phone', 'mobile', 'website']
            },
            {
              title: 'Lead Details',
              fields: ['status', 'lead_source', 'rating', 'industry', 'annual_revenue', 'employees']
            },
            {
              title: 'Address',
              fields: ['street', 'city', 'state', 'postal_code', 'country']
            }
          ],
          extraTabs: [
            { key: 'convert', label: 'Convert' }
          ]
        }}
      />
    );
  }

  return (
    <RecordList
      objectType="Lead"
      title="Leads"
      subtitle="Track and convert your sales leads"
      icon="target"
      service={leadsService}
      columns={columns}
      filters={filters}
      bulkActions={bulkActions}
      onRecordClick={setSelectedRecord}
    />
  );
};

function getStatusVariant(status) {
  const variants = { 'New': 'info', 'Working': 'warning', 'Nurturing': 'primary', 'Qualified': 'success', 'Unqualified': 'gray' };
  return variants[status] || 'gray';
}

function getRatingVariant(rating) {
  const variants = { 'Hot': 'danger', 'Warm': 'warning', 'Cold': 'info' };
  return variants[rating] || 'gray';
}

export default LeadsPage;
