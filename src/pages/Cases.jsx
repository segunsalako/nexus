// ============================================================================
// NEXUS CRM/ERP - CASES PAGE
// ============================================================================

import React, { useState } from 'react';
import { RecordList } from '../components/RecordList';
import { RecordDetail } from '../components/RecordDetail';
import { casesService } from '../services/api';
import { Badge, Avatar } from '../components/ui';

const CasesPage = () => {
  const [selectedRecord, setSelectedRecord] = useState(null);

  const columns = [
    {
      key: 'case_number',
      label: 'Case #',
      sortable: true,
      render: (value) => <span style={{ fontFamily: 'monospace' }}>{value}</span>
    },
    {
      key: 'subject',
      label: 'Subject',
      primary: true,
      sortable: true,
    },
    { key: 'account_name', label: 'Account' },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => <Badge variant={getStatusVariant(value)}>{value}</Badge>
    },
    {
      key: 'priority',
      label: 'Priority',
      sortable: true,
      render: (value) => <Badge variant={getPriorityVariant(value)}>{value}</Badge>
    },
    { key: 'origin', label: 'Origin' },
    {
      key: 'created_at',
      label: 'Created',
      sortable: true,
      render: (value) => value ? new Date(value).toLocaleDateString() : '—'
    },
  ];

  const filters = [
    { key: 'status', label: 'Status', options: ['New', 'Working', 'Escalated', 'Closed'] },
    { key: 'priority', label: 'Priority', options: ['Low', 'Medium', 'High', 'Critical'] },
    { key: 'origin', label: 'Origin', options: ['Email', 'Phone', 'Web', 'Chat'] },
  ];

  if (selectedRecord) {
    return (
      <RecordDetail
        objectType="Case"
        recordId={selectedRecord.id}
        service={casesService}
        onBack={() => setSelectedRecord(null)}
        onDelete={() => setSelectedRecord(null)}
        config={{
          includes: ['comments'],
          sections: [
            {
              title: 'Case Information',
              fields: ['case_number', 'subject', 'status', 'priority', 'origin', 'type', 'reason']
            },
            {
              title: 'Description',
              fields: ['description']
            }
          ],
          relatedLists: [
            {
              title: 'Comments',
              field: 'comments',
              columns: [
                { key: 'body', label: 'Comment' },
                { key: 'created_at', label: 'Date' },
                { key: 'is_public', label: 'Public' }
              ]
            }
          ]
        }}
      />
    );
  }

  return (
    <RecordList
      objectType="Case"
      title="Cases"
      subtitle="Manage customer support cases"
      icon="headphones"
      service={casesService}
      columns={columns}
      filters={filters}
      defaultSort="created_at"
      onRecordClick={setSelectedRecord}
    />
  );
};

function getStatusVariant(status) {
  const variants = { 'New': 'info', 'Working': 'warning', 'Escalated': 'danger', 'Closed': 'success' };
  return variants[status] || 'gray';
}

function getPriorityVariant(priority) {
  const variants = { 'Low': 'gray', 'Medium': 'info', 'High': 'warning', 'Critical': 'danger' };
  return variants[priority] || 'gray';
}

export default CasesPage;
