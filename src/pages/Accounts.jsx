// ============================================================================
// NEXUS CRM/ERP - ACCOUNTS PAGE
// Account management with list and detail views
// ============================================================================

import React, { useState } from 'react';
import { RecordList } from '../components/RecordList';
import { RecordDetail } from '../components/RecordDetail';
import { accountsService } from '../services/api';
import { Badge, Avatar } from '../components/ui';

const AccountsPage = () => {
  const [selectedRecord, setSelectedRecord] = useState(null);

  const columns = [
    {
      key: 'name',
      label: 'Account Name',
      primary: true,
      sortable: true,
      render: (value, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Avatar name={value} size="sm" />
          <div>
            <div style={{ fontWeight: 500 }}>{value}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{row.website}</div>
          </div>
        </div>
      )
    },
    { key: 'type', label: 'Type', sortable: true },
    { key: 'industry', label: 'Industry', sortable: true },
    { key: 'phone', label: 'Phone' },
    {
      key: 'annual_revenue',
      label: 'Annual Revenue',
      sortable: true,
      render: (value) => value ? `$${(value / 1000).toFixed(0)}K` : '—'
    },
    {
      key: 'rating',
      label: 'Rating',
      render: (value) => value ? <Badge variant={getRatingVariant(value)}>{value}</Badge> : '—'
    },
  ];

  const filters = [
    { key: 'type', label: 'Type', options: ['Prospect', 'Customer', 'Partner', 'Competitor', 'Other'] },
    { key: 'industry', label: 'Industry', options: ['Technology', 'Finance', 'Healthcare', 'Manufacturing', 'Retail', 'Other'] },
    { key: 'rating', label: 'Rating', options: ['Hot', 'Warm', 'Cold'] },
  ];

  const bulkActions = [
    {
      label: 'Change Owner',
      icon: 'users',
      handler: async (ids) => {
        console.log('Change owner for:', ids);
      }
    },
    {
      label: 'Delete',
      icon: 'trash',
      variant: 'danger',
      handler: async (ids) => {
        await accountsService.bulkDelete(ids);
      },
      successMessage: 'Accounts deleted'
    },
  ];

  if (selectedRecord) {
    return (
      <RecordDetail
        objectType="Account"
        recordId={selectedRecord.id}
        service={accountsService}
        onBack={() => setSelectedRecord(null)}
        onDelete={() => setSelectedRecord(null)}
        config={{
          includes: ['contacts', 'opportunities', 'cases'],
          sections: [
            {
              title: 'Account Information',
              fields: ['name', 'type', 'industry', 'phone', 'website', 'annual_revenue', 'employees']
            },
            {
              title: 'Address',
              fields: ['billing_street', 'billing_city', 'billing_state', 'billing_postal_code', 'billing_country']
            },
            {
              title: 'Additional Information',
              fields: ['rating', 'ownership', 'ticker_symbol', 'sic_code', 'description']
            }
          ],
          relatedLists: [
            {
              title: 'Contacts',
              field: 'contacts',
              columns: [
                { key: 'first_name', label: 'First Name' },
                { key: 'last_name', label: 'Last Name' },
                { key: 'email', label: 'Email' },
                { key: 'title', label: 'Title' }
              ]
            },
            {
              title: 'Opportunities',
              field: 'opportunities',
              columns: [
                { key: 'name', label: 'Name' },
                { key: 'amount', label: 'Amount' },
                { key: 'stage', label: 'Stage' },
                { key: 'close_date', label: 'Close Date' }
              ]
            },
            {
              title: 'Cases',
              field: 'cases',
              columns: [
                { key: 'case_number', label: 'Case #' },
                { key: 'subject', label: 'Subject' },
                { key: 'status', label: 'Status' },
                { key: 'priority', label: 'Priority' }
              ]
            }
          ]
        }}
      />
    );
  }

  return (
    <RecordList
      objectType="Account"
      title="Accounts"
      subtitle="Manage your customer and prospect accounts"
      icon="building"
      service={accountsService}
      columns={columns}
      filters={filters}
      bulkActions={bulkActions}
      onRecordClick={setSelectedRecord}
    />
  );
};

function getRatingVariant(rating) {
  const variants = { 'Hot': 'danger', 'Warm': 'warning', 'Cold': 'info' };
  return variants[rating] || 'gray';
}

export default AccountsPage;
