// ============================================================================
// NEXUS CRM/ERP - RECORD LIST PAGE
// Universal list view component for any object type
// ============================================================================

import React, { useState, useCallback } from 'react';
import { usePagination, useSelection, useModal, useDebounce, useToast } from '../hooks';
import {
  Icon, Button, Modal, Badge, Avatar, Table, Pagination, Input, Select,
  Dropdown, DropdownItem, Card, CardHeader, EmptyState
} from './ui';

// ============================================================================
// RECORD LIST PAGE
// ============================================================================

export const RecordList = ({
  objectType,
  title,
  subtitle,
  icon = 'briefcase',
  service,
  columns,
  filters: filterConfig = [],
  defaultSort = 'created_at',
  defaultOrder = 'desc',
  onRecordClick,
  onCreate,
  bulkActions = [],
}) => {
  const toast = useToast();
  const createModal = useModal();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState({});
  const [viewMode, setViewMode] = useState('table'); // table, kanban, cards
  
  const debouncedSearch = useDebounce(searchQuery, 300);

  // Pagination hook
  const {
    data,
    meta,
    loading,
    page,
    limit,
    sort,
    goToPage,
    changeLimit,
    changeSort,
    changeFilters,
    refetch,
  } = usePagination(
    (params) => service.list({
      ...params,
      search: debouncedSearch,
      ...activeFilters,
      sort: params.sort || defaultSort,
      order: defaultOrder,
    }),
    { initialLimit: 25 }
  );

  // Selection hook
  const {
    selectedIds,
    selectedItems,
    isSelected,
    toggle: toggleSelection,
    selectAll,
    deselectAll,
    toggleAll,
    isAllSelected,
  } = useSelection(data);

  // Handle filter changes
  const handleFilterChange = useCallback((filterKey, value) => {
    setActiveFilters(prev => ({
      ...prev,
      [filterKey]: value || undefined,
    }));
    changeFilters({
      ...activeFilters,
      [filterKey]: value || undefined,
    });
  }, [activeFilters, changeFilters]);

  // Handle bulk action
  const handleBulkAction = useCallback(async (action) => {
    if (selectedIds.length === 0) {
      toast.warning('Please select at least one record');
      return;
    }

    try {
      await action.handler(selectedIds, selectedItems);
      toast.success(action.successMessage || 'Action completed');
      deselectAll();
      refetch();
    } catch (error) {
      toast.error(error.message);
    }
  }, [selectedIds, selectedItems, deselectAll, refetch, toast]);

  // Export handler
  const handleExport = useCallback(async (format) => {
    toast.info(`Exporting ${data.length} records to ${format}...`);
    // Would call export API
  }, [data, toast]);

  return (
    <div className="record-list">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>
            <Icon name={icon} /> {title}
          </h1>
          <p>{subtitle || `${meta.total} ${objectType.toLowerCase()}s`}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Dropdown
            trigger={
              <Button variant="secondary">
                <Icon name="download" /> Export
              </Button>
            }
          >
            <DropdownItem icon="file" onClick={() => handleExport('csv')}>Export to CSV</DropdownItem>
            <DropdownItem icon="file" onClick={() => handleExport('xlsx')}>Export to Excel</DropdownItem>
          </Dropdown>
          <Button onClick={() => createModal.open()}>
            <Icon name="plus" /> New {objectType}
          </Button>
        </div>
      </div>

      {/* Toolbar */}
      <Card style={{ marginBottom: '1rem' }}>
        <div style={{ padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          {/* Search */}
          <Input
            icon="search"
            placeholder={`Search ${objectType.toLowerCase()}s...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: 280 }}
          />

          {/* Filters */}
          {filterConfig.map((filter, i) => (
            <Select
              key={i}
              value={activeFilters[filter.key] || ''}
              onChange={(e) => handleFilterChange(filter.key, e.target.value)}
              options={filter.options}
              placeholder={filter.label}
              style={{ width: 150 }}
            />
          ))}

          {/* Clear Filters */}
          {Object.keys(activeFilters).length > 0 && (
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => {
                setActiveFilters({});
                changeFilters({});
              }}
            >
              Clear Filters
            </Button>
          )}

          <div style={{ flex: 1 }} />

          {/* View Mode Toggle */}
          <div style={{ display: 'flex', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)' }}>
            <Button 
              variant={viewMode === 'table' ? 'primary' : 'ghost'} 
              size="sm"
              onClick={() => setViewMode('table')}
              style={{ borderRadius: 'var(--radius-lg) 0 0 var(--radius-lg)', border: 'none' }}
            >
              <Icon name="menu" size={16} />
            </Button>
            <Button 
              variant={viewMode === 'cards' ? 'primary' : 'ghost'} 
              size="sm"
              onClick={() => setViewMode('cards')}
              style={{ borderRadius: '0 var(--radius-lg) var(--radius-lg) 0', border: 'none' }}
            >
              <Icon name="grid" size={16} />
            </Button>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedIds.length > 0 && (
          <div style={{ 
            padding: '0.75rem 1rem', 
            borderTop: '1px solid var(--border-color)',
            background: 'var(--primary-light)',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem'
          }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>
              {selectedIds.length} selected
            </span>
            {bulkActions.map((action, i) => (
              <Button 
                key={i} 
                size="sm" 
                variant={action.variant || 'secondary'}
                onClick={() => handleBulkAction(action)}
              >
                {action.icon && <Icon name={action.icon} size={14} />}
                {action.label}
              </Button>
            ))}
            <Button size="sm" variant="ghost" onClick={deselectAll}>
              Clear Selection
            </Button>
          </div>
        )}
      </Card>

      {/* Data Table */}
      {viewMode === 'table' && (
        <Card>
          <Table
            columns={columns}
            data={data}
            loading={loading}
            selectable
            selectedIds={selectedIds}
            onSelectionChange={(ids) => {
              if (ids.length === 0) deselectAll();
              else if (ids.length === data.length) selectAll();
              else {
                // Toggle individual
                const added = ids.filter(id => !selectedIds.includes(id));
                const removed = selectedIds.filter(id => !ids.includes(id));
                added.forEach(toggleSelection);
                removed.forEach(toggleSelection);
              }
            }}
            onRowClick={onRecordClick}
            sortColumn={sort?.split(' ')[0]}
            sortDirection={sort?.includes('desc') ? 'desc' : 'asc'}
            onSort={(col) => changeSort(col === sort?.split(' ')[0] && !sort?.includes('desc') ? `${col} desc` : col)}
            emptyMessage={
              <EmptyState
                icon={icon}
                title={`No ${objectType.toLowerCase()}s found`}
                description={searchQuery ? `No results for "${searchQuery}"` : `Create your first ${objectType.toLowerCase()}`}
                action={
                  !searchQuery && (
                    <Button onClick={() => createModal.open()}>
                      <Icon name="plus" /> New {objectType}
                    </Button>
                  )
                }
              />
            }
          />
          <Pagination
            page={page}
            totalPages={meta.totalPages}
            onPageChange={goToPage}
            limit={limit}
            onLimitChange={changeLimit}
          />
        </Card>
      )}

      {/* Card View */}
      {viewMode === 'cards' && (
        <div className="grid-3" style={{ gap: '1rem' }}>
          {loading ? (
            Array(6).fill(0).map((_, i) => (
              <Card key={i}>
                <div style={{ padding: '1rem' }}>
                  <div className="skeleton" style={{ height: 20, width: '60%', marginBottom: '0.5rem' }} />
                  <div className="skeleton" style={{ height: 14, width: '80%', marginBottom: '0.5rem' }} />
                  <div className="skeleton" style={{ height: 14, width: '40%' }} />
                </div>
              </Card>
            ))
          ) : data.length === 0 ? (
            <div style={{ gridColumn: 'span 3' }}>
              <EmptyState
                icon={icon}
                title={`No ${objectType.toLowerCase()}s found`}
                description={searchQuery ? `No results for "${searchQuery}"` : `Create your first ${objectType.toLowerCase()}`}
              />
            </div>
          ) : (
            data.map((record) => (
              <RecordCard
                key={record.id}
                record={record}
                objectType={objectType}
                columns={columns}
                onClick={() => onRecordClick?.(record)}
                selected={isSelected(record.id)}
                onSelect={() => toggleSelection(record.id)}
              />
            ))
          )}
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={createModal.isOpen}
        onClose={createModal.close}
        title={`New ${objectType}`}
        size="lg"
      >
        <CreateRecordForm
          objectType={objectType}
          onSave={async (data) => {
            await service.create(data);
            toast.success(`${objectType} created successfully`);
            createModal.close();
            refetch();
            onCreate?.();
          }}
          onCancel={createModal.close}
        />
      </Modal>
    </div>
  );
};

// ============================================================================
// RECORD CARD (for card view)
// ============================================================================

const RecordCard = ({ record, objectType, columns, onClick, selected, onSelect }) => {
  const displayName = record.name || 
    `${record.first_name || ''} ${record.last_name || ''}`.trim() ||
    record.subject ||
    `${objectType} Record`;

  const primaryColumn = columns.find(c => c.primary) || columns[0];
  const secondaryColumns = columns.filter(c => !c.primary).slice(0, 3);

  return (
    <Card 
      style={{ 
        cursor: 'pointer',
        border: selected ? '2px solid var(--primary)' : undefined,
        transition: 'all 0.15s ease'
      }}
      onClick={onClick}
    >
      <div style={{ padding: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.75rem' }}>
          <input
            type="checkbox"
            checked={selected}
            onChange={(e) => {
              e.stopPropagation();
              onSelect();
            }}
          />
          <Avatar name={displayName} size="md" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 600, fontSize: '0.9375rem', marginBottom: '0.25rem' }}>
              {displayName}
            </div>
            {record.status && (
              <Badge variant={getStatusVariant(record.status)}>
                {record.status}
              </Badge>
            )}
          </div>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {secondaryColumns.map((col, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>{col.label}</span>
              <span style={{ color: 'var(--text-primary)' }}>
                {col.render ? col.render(record[col.key], record) : record[col.key] || '—'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

// ============================================================================
// CREATE RECORD FORM
// ============================================================================

const CreateRecordForm = ({ objectType, onSave, onCancel }) => {
  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);

  const handleChange = (field, value) => {
    setValues(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(values);
    } finally {
      setSaving(false);
    }
  };

  const fields = getCreateFields(objectType);

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        {fields.map((field, i) => (
          <div key={i} style={field.fullWidth ? { gridColumn: 'span 2' } : {}}>
            {field.type === 'select' ? (
              <Select
                label={field.label + (field.required ? ' *' : '')}
                value={values[field.name] || ''}
                onChange={(e) => handleChange(field.name, e.target.value)}
                options={field.options}
                placeholder={`Select ${field.label}`}
                required={field.required}
              />
            ) : field.type === 'textarea' ? (
              <Textarea
                label={field.label}
                value={values[field.name] || ''}
                onChange={(e) => handleChange(field.name, e.target.value)}
                rows={3}
              />
            ) : (
              <Input
                label={field.label + (field.required ? ' *' : '')}
                type={field.type || 'text'}
                value={values[field.name] || ''}
                onChange={(e) => handleChange(field.name, e.target.value)}
                required={field.required}
              />
            )}
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={saving}>Create {objectType}</Button>
      </div>
    </form>
  );
};

// ============================================================================
// HELPERS
// ============================================================================

function getStatusVariant(status) {
  const variants = {
    'New': 'info', 'Open': 'info', 'Working': 'warning', 'Pending': 'warning',
    'Closed': 'gray', 'Resolved': 'success', 'Completed': 'success', 'Won': 'success',
    'Lost': 'danger', 'Converted': 'success',
  };
  return variants[status] || 'gray';
}

function getCreateFields(objectType) {
  const configs = {
    Account: [
      { name: 'name', label: 'Account Name', required: true },
      { name: 'type', label: 'Type', type: 'select', options: ['Prospect', 'Customer', 'Partner'] },
      { name: 'industry', label: 'Industry', type: 'select', options: ['Technology', 'Finance', 'Healthcare', 'Other'] },
      { name: 'website', label: 'Website' },
      { name: 'phone', label: 'Phone', type: 'tel' },
    ],
    Contact: [
      { name: 'first_name', label: 'First Name' },
      { name: 'last_name', label: 'Last Name', required: true },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'phone', label: 'Phone', type: 'tel' },
      { name: 'title', label: 'Title' },
    ],
    Lead: [
      { name: 'first_name', label: 'First Name' },
      { name: 'last_name', label: 'Last Name', required: true },
      { name: 'company', label: 'Company', required: true },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'phone', label: 'Phone', type: 'tel' },
      { name: 'lead_source', label: 'Lead Source', type: 'select', options: ['Web', 'Referral', 'Trade Show', 'Cold Call'] },
    ],
    Opportunity: [
      { name: 'name', label: 'Opportunity Name', required: true },
      { name: 'amount', label: 'Amount', type: 'number' },
      { name: 'close_date', label: 'Close Date', type: 'date', required: true },
      { name: 'stage', label: 'Stage', type: 'select', options: ['Qualification', 'Needs Analysis', 'Proposal', 'Negotiation'], required: true },
    ],
    Case: [
      { name: 'subject', label: 'Subject', required: true },
      { name: 'priority', label: 'Priority', type: 'select', options: ['Low', 'Medium', 'High', 'Critical'] },
      { name: 'origin', label: 'Origin', type: 'select', options: ['Email', 'Phone', 'Web', 'Chat'] },
      { name: 'description', label: 'Description', type: 'textarea', fullWidth: true },
    ],
  };
  return configs[objectType] || [];
}

export default RecordList;
