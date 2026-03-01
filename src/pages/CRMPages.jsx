// ============================================================================
// NEXUS CRM/ERP - CRM PAGES
// Sales module pages: Leads, Accounts, Contacts, Opportunities
// ============================================================================

import React, { useState } from 'react';
import { RecordList } from '../components/RecordList';
import { RecordDetail } from '../components/RecordDetail';
import { Icon, Badge, Avatar } from '../components/ui';
import { 
  leadsService, 
  accountsService, 
  contactsService, 
  opportunitiesService 
} from '../services/api';

// ============================================================================
// LEADS PAGE
// ============================================================================

export const LeadsPage = () => {
  const [selectedRecord, setSelectedRecord] = useState(null);

  const columns = [
    { 
      key: 'name', 
      label: 'Name', 
      primary: true,
      render: (_, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Avatar name={`${row.first_name} ${row.last_name}`} size="sm" />
          <div>
            <div style={{ fontWeight: 500 }}>{row.first_name} {row.last_name}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{row.title || 'No Title'}</div>
          </div>
        </div>
      )
    },
    { key: 'company', label: 'Company' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { 
      key: 'status', 
      label: 'Status',
      render: (value) => <Badge variant={getLeadStatusVariant(value)}>{value || 'New'}</Badge>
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
    { key: 'source', label: 'Source', options: ['Web', 'Referral', 'Trade Show', 'Cold Call', 'Partner', 'Other'] },
  ];

  const bulkActions = [
    { 
      label: 'Convert', 
      icon: 'check', 
      handler: async (ids) => {
        // Would convert leads to opportunities
        console.log('Converting leads:', ids);
      },
      successMessage: 'Leads converted successfully'
    },
    { 
      label: 'Reassign', 
      icon: 'userCheck',
      handler: async (ids) => console.log('Reassigning:', ids)
    },
    { 
      label: 'Delete', 
      icon: 'trash', 
      variant: 'danger',
      handler: async (ids) => leadsService.bulkDelete(ids),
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
          includes: ['activities'],
          sections: [
            { title: 'Lead Information', fields: ['first_name', 'last_name', 'company', 'title', 'email', 'phone', 'mobile', 'website'] },
            { title: 'Lead Details', fields: ['lead_source', 'status', 'industry', 'rating', 'annual_revenue', 'employees'] },
            { title: 'Address', fields: ['street', 'city', 'state', 'postal_code', 'country'] },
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
      subtitle="Manage your sales leads"
      icon="target"
      service={leadsService}
      columns={columns}
      filters={filters}
      bulkActions={bulkActions}
      onRecordClick={setSelectedRecord}
    />
  );
};

// ============================================================================
// ACCOUNTS PAGE
// ============================================================================

export const AccountsPage = () => {
  const [selectedRecord, setSelectedRecord] = useState(null);

  const columns = [
    { 
      key: 'name', 
      label: 'Account Name', 
      primary: true,
      sortable: true,
      render: (value, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ 
            width: 36, height: 36, borderRadius: 'var(--radius-lg)',
            background: 'var(--primary-light)', color: 'var(--primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Icon name="building" size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 500 }}>{value}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{row.industry || 'No Industry'}</div>
          </div>
        </div>
      )
    },
    { 
      key: 'type', 
      label: 'Type',
      render: (value) => value ? <Badge variant={getAccountTypeVariant(value)}>{value}</Badge> : '—'
    },
    { key: 'phone', label: 'Phone' },
    { key: 'website', label: 'Website' },
    { 
      key: 'annual_revenue', 
      label: 'Revenue',
      sortable: true,
      render: (value) => value ? formatCurrency(value) : '—'
    },
    { 
      key: 'employees', 
      label: 'Employees',
      sortable: true,
      render: (value) => value ? value.toLocaleString() : '—'
    },
  ];

  const filters = [
    { key: 'type', label: 'Type', options: ['Prospect', 'Customer', 'Partner', 'Competitor', 'Other'] },
    { key: 'industry', label: 'Industry', options: ['Technology', 'Finance', 'Healthcare', 'Manufacturing', 'Retail', 'Other'] },
  ];

  const bulkActions = [
    { label: 'Merge', icon: 'merge', handler: async (ids) => console.log('Merging:', ids) },
    { label: 'Change Owner', icon: 'userCheck', handler: async (ids) => console.log('Changing owner:', ids) },
    { label: 'Delete', icon: 'trash', variant: 'danger', handler: async (ids) => accountsService.bulkDelete(ids) },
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
            { title: 'Account Information', fields: ['name', 'type', 'industry', 'website', 'phone', 'fax'] },
            { title: 'Financial Details', fields: ['annual_revenue', 'employees', 'ownership', 'ticker_symbol'] },
            { title: 'Billing Address', fields: ['billing_street', 'billing_city', 'billing_state', 'billing_postal_code', 'billing_country'] },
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
                { key: 'stage', label: 'Stage' },
                { key: 'amount', label: 'Amount' },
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
      subtitle="Manage your customer accounts"
      icon="building"
      service={accountsService}
      columns={columns}
      filters={filters}
      bulkActions={bulkActions}
      onRecordClick={setSelectedRecord}
    />
  );
};

// ============================================================================
// CONTACTS PAGE
// ============================================================================

export const ContactsPage = () => {
  const [selectedRecord, setSelectedRecord] = useState(null);

  const columns = [
    { 
      key: 'name', 
      label: 'Name', 
      primary: true,
      render: (_, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Avatar name={`${row.first_name} ${row.last_name}`} size="sm" />
          <div>
            <div style={{ fontWeight: 500 }}>{row.first_name} {row.last_name}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{row.title || 'No Title'}</div>
          </div>
        </div>
      )
    },
    { key: 'account_name', label: 'Account' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'department', label: 'Department' },
  ];

  const filters = [
    { key: 'lead_source', label: 'Source', options: ['Web', 'Referral', 'Trade Show', 'Partner', 'Other'] },
  ];

  if (selectedRecord) {
    return (
      <RecordDetail
        objectType="Contact"
        recordId={selectedRecord.id}
        service={contactsService}
        onBack={() => setSelectedRecord(null)}
        onDelete={() => setSelectedRecord(null)}
        config={{
          includes: ['activities'],
          sections: [
            { title: 'Contact Information', fields: ['first_name', 'last_name', 'email', 'phone', 'mobile', 'title', 'department'] },
            { title: 'Mailing Address', fields: ['mailing_street', 'mailing_city', 'mailing_state', 'mailing_postal_code', 'mailing_country'] },
            { title: 'Additional Info', fields: ['birthdate', 'lead_source', 'assistant_name', 'assistant_phone'] },
          ],
        }}
      />
    );
  }

  return (
    <RecordList
      objectType="Contact"
      title="Contacts"
      subtitle="Manage your contact relationships"
      icon="users"
      service={contactsService}
      columns={columns}
      filters={filters}
      onRecordClick={setSelectedRecord}
    />
  );
};

// ============================================================================
// OPPORTUNITIES PAGE
// ============================================================================

export const OpportunitiesPage = () => {
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // list, kanban

  const columns = [
    { 
      key: 'name', 
      label: 'Opportunity', 
      primary: true,
      sortable: true,
      render: (value, row) => (
        <div>
          <div style={{ fontWeight: 500 }}>{value}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{row.account_name || 'No Account'}</div>
        </div>
      )
    },
    { 
      key: 'stage', 
      label: 'Stage',
      render: (value) => <Badge variant={getStageVariant(value)}>{value}</Badge>
    },
    { 
      key: 'amount', 
      label: 'Amount',
      sortable: true,
      render: (value) => value ? formatCurrency(value) : '—'
    },
    { 
      key: 'probability', 
      label: 'Prob %',
      render: (value) => value ? `${value}%` : '—'
    },
    { 
      key: 'close_date', 
      label: 'Close Date',
      sortable: true,
      render: (value) => value ? new Date(value).toLocaleDateString() : '—'
    },
    { key: 'type', label: 'Type' },
  ];

  const filters = [
    { key: 'stage', label: 'Stage', options: ['Qualification', 'Needs Analysis', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'] },
    { key: 'type', label: 'Type', options: ['New Business', 'Existing Business', 'Renewal'] },
  ];

  const bulkActions = [
    { label: 'Change Stage', icon: 'edit', handler: async (ids) => console.log('Changing stage:', ids) },
    { label: 'Change Owner', icon: 'userCheck', handler: async (ids) => console.log('Changing owner:', ids) },
    { label: 'Delete', icon: 'trash', variant: 'danger', handler: async (ids) => opportunitiesService.bulkDelete(ids) },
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
            { title: 'Opportunity Information', fields: ['name', 'account_id', 'stage', 'amount', 'probability', 'close_date'] },
            { title: 'Details', fields: ['type', 'lead_source', 'next_step', 'description'] },
          ],
          relatedLists: [
            { 
              title: 'Products', 
              field: 'products',
              columns: [
                { key: 'product_id', label: 'Product' },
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
            },
          ],
          extraTabs: [
            { key: 'quotes', label: 'Quotes' },
            { key: 'path', label: 'Sales Path' }
          ]
        }}
      />
    );
  }

  return (
    <RecordList
      objectType="Opportunity"
      title="Opportunities"
      subtitle="Manage your sales pipeline"
      icon="briefcase"
      service={opportunitiesService}
      columns={columns}
      filters={filters}
      bulkActions={bulkActions}
      onRecordClick={setSelectedRecord}
      defaultSort="close_date"
    />
  );
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', { 
    style: 'currency', 
    currency: 'USD', 
    minimumFractionDigits: 0, 
    maximumFractionDigits: 0 
  }).format(value);
}

function getLeadStatusVariant(status) {
  const variants = {
    'New': 'info',
    'Working': 'warning',
    'Nurturing': 'primary',
    'Qualified': 'success',
    'Unqualified': 'gray',
  };
  return variants[status] || 'gray';
}

function getRatingVariant(rating) {
  const variants = { 'Hot': 'danger', 'Warm': 'warning', 'Cold': 'info' };
  return variants[rating] || 'gray';
}

function getAccountTypeVariant(type) {
  const variants = {
    'Prospect': 'info',
    'Customer': 'success',
    'Partner': 'primary',
    'Competitor': 'warning',
  };
  return variants[type] || 'gray';
}

function getStageVariant(stage) {
  const variants = {
    'Qualification': 'info',
    'Needs Analysis': 'info',
    'Proposal': 'warning',
    'Negotiation': 'warning',
    'Closed Won': 'success',
    'Closed Lost': 'danger',
  };
  return variants[stage] || 'gray';
}

export default { LeadsPage, AccountsPage, ContactsPage, OpportunitiesPage };
