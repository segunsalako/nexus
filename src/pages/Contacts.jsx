// ============================================================================
// NEXUS CRM/ERP - CONTACTS PAGE
// ============================================================================

import React, { useState } from 'react';
import { RecordList } from '../components/RecordList';
import { RecordDetail } from '../components/RecordDetail';
import { contactsService } from '../services/api';
import { Badge, Avatar } from '../components/ui';

const ContactsPage = () => {
  const [selectedRecord, setSelectedRecord] = useState(null);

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
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{row.title}</div>
          </div>
        </div>
      )
    },
    { key: 'account_name', label: 'Account', sortable: true },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'department', label: 'Department' },
  ];

  const filters = [
    { key: 'lead_source', label: 'Lead Source', options: ['Web', 'Referral', 'Trade Show', 'Cold Call', 'Partner', 'Other'] },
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
          sections: [
            {
              title: 'Contact Information',
              fields: ['first_name', 'last_name', 'email', 'phone', 'mobile', 'title', 'department']
            },
            {
              title: 'Address',
              fields: ['mailing_street', 'mailing_city', 'mailing_state', 'mailing_postal_code', 'mailing_country']
            }
          ]
        }}
      />
    );
  }

  return (
    <RecordList
      objectType="Contact"
      title="Contacts"
      subtitle="Manage your business contacts"
      icon="users"
      service={contactsService}
      columns={columns}
      filters={filters}
      onRecordClick={setSelectedRecord}
    />
  );
};

export default ContactsPage;
