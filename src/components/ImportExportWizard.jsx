// ============================================================================
// NEXUS CRM/ERP - IMPORT/EXPORT WIZARD
// Data import and export tools with mapping and validation
// ============================================================================

import React, { useState, useCallback } from 'react';
import { useToast } from '../hooks';
import { 
  Icon, Button, Card, CardHeader, CardBody, Badge, 
  Modal, Input, Select, Checkbox, Spinner, Tabs
} from './ui';

// ============================================================================
// IMPORT WIZARD
// ============================================================================

export const ImportWizard = ({ isOpen, onClose, objectType = null }) => {
  const toast = useToast();
  const [step, setStep] = useState(1);
  const [config, setConfig] = useState({
    objectType: objectType || 'Account',
    file: null,
    mappings: {},
    options: {
      skipDuplicates: true,
      updateExisting: false,
      triggerWorkflows: true,
    },
    preview: [],
    errors: [],
  });
  const [importing, setImporting] = useState(false);

  const steps = [
    { num: 1, label: 'Select Object' },
    { num: 2, label: 'Upload File' },
    { num: 3, label: 'Map Fields' },
    { num: 4, label: 'Review & Import' },
  ];

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setConfig({ ...config, file });

    // Parse CSV preview (mock)
    setTimeout(() => {
      const mockPreview = generateMockPreview(config.objectType);
      setConfig(prev => ({ ...prev, preview: mockPreview.rows }));
      // Auto-generate field mappings
      const mappings = {};
      mockPreview.headers.forEach(header => {
        const match = findMatchingField(header, config.objectType);
        if (match) mappings[header] = match;
      });
      setConfig(prev => ({ ...prev, mappings }));
      setStep(3);
    }, 500);
  };

  const handleImport = async () => {
    setImporting(true);
    try {
      // Simulate import
      await new Promise(resolve => setTimeout(resolve, 2000));
      toast.success(`Successfully imported ${config.preview.length} records`);
      onClose();
    } catch (err) {
      toast.error('Import failed');
    } finally {
      setImporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Import Data" size="xl">
      <div style={{ minHeight: 400 }}>
        {/* Progress Steps */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          marginBottom: '2rem',
          position: 'relative',
        }}>
          {/* Progress Line */}
          <div style={{
            position: 'absolute',
            top: 15,
            left: '10%',
            right: '10%',
            height: 2,
            background: 'var(--border-color)',
            zIndex: 0,
          }}>
            <div style={{
              height: '100%',
              background: 'var(--primary)',
              width: `${((step - 1) / 3) * 100}%`,
              transition: 'width 0.3s ease',
            }} />
          </div>

          {steps.map((s) => (
            <div key={s.num} style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
              <div style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: step >= s.num ? 'var(--primary)' : 'var(--bg-secondary)',
                border: `2px solid ${step >= s.num ? 'var(--primary)' : 'var(--border-color)'}`,
                color: step >= s.num ? 'white' : 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 0.5rem',
                fontWeight: 600,
                fontSize: '0.875rem',
              }}>
                {step > s.num ? <Icon name="check" size={16} /> : s.num}
              </div>
              <div style={{ 
                fontSize: '0.75rem', 
                color: step >= s.num ? 'var(--text-primary)' : 'var(--text-muted)',
                fontWeight: step === s.num ? 500 : 400,
              }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>

        {/* Step Content */}
        {step === 1 && (
          <Step1SelectObject
            config={config}
            setConfig={setConfig}
            onNext={() => setStep(2)}
          />
        )}
        {step === 2 && (
          <Step2UploadFile
            config={config}
            onFileUpload={handleFileUpload}
            onBack={() => setStep(1)}
          />
        )}
        {step === 3 && (
          <Step3MapFields
            config={config}
            setConfig={setConfig}
            onBack={() => setStep(2)}
            onNext={() => setStep(4)}
          />
        )}
        {step === 4 && (
          <Step4Review
            config={config}
            setConfig={setConfig}
            onBack={() => setStep(3)}
            onImport={handleImport}
            importing={importing}
          />
        )}
      </div>
    </Modal>
  );
};

// ============================================================================
// STEP 1: SELECT OBJECT
// ============================================================================

const Step1SelectObject = ({ config, setConfig, onNext }) => {
  const objects = [
    { value: 'Account', label: 'Accounts', icon: 'building' },
    { value: 'Contact', label: 'Contacts', icon: 'users' },
    { value: 'Lead', label: 'Leads', icon: 'target' },
    { value: 'Opportunity', label: 'Opportunities', icon: 'briefcase' },
    { value: 'Case', label: 'Cases', icon: 'headphones' },
    { value: 'Product', label: 'Products', icon: 'package' },
  ];

  return (
    <div>
      <h3 style={{ marginBottom: '1rem' }}>What type of data do you want to import?</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
        {objects.map(obj => (
          <div
            key={obj.value}
            onClick={() => setConfig({ ...config, objectType: obj.value })}
            style={{
              padding: '1.5rem',
              background: config.objectType === obj.value ? 'var(--primary-light)' : 'var(--bg-secondary)',
              border: `2px solid ${config.objectType === obj.value ? 'var(--primary)' : 'var(--border-color)'}`,
              borderRadius: 'var(--radius-lg)',
              cursor: 'pointer',
              textAlign: 'center',
              transition: 'all 0.15s',
            }}
          >
            <Icon name={obj.icon} size={32} style={{ marginBottom: '0.75rem', color: 'var(--primary)' }} />
            <div style={{ fontWeight: 500 }}>{obj.label}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem' }}>
        <Button onClick={onNext}>Next</Button>
      </div>
    </div>
  );
};

// ============================================================================
// STEP 2: UPLOAD FILE
// ============================================================================

const Step2UploadFile = ({ config, onFileUpload, onBack }) => {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileUpload({ target: { files: e.dataTransfer.files } });
    }
  };

  return (
    <div>
      <h3 style={{ marginBottom: '1rem' }}>Upload your CSV file</h3>
      
      {/* Drop Zone */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        style={{
          border: `2px dashed ${dragActive ? 'var(--primary)' : 'var(--border-color)'}`,
          borderRadius: 'var(--radius-lg)',
          padding: '3rem',
          textAlign: 'center',
          background: dragActive ? 'var(--primary-light)' : 'var(--bg-secondary)',
          transition: 'all 0.15s',
        }}
      >
        <Icon name="upload" size={48} style={{ marginBottom: '1rem', color: 'var(--text-muted)' }} />
        <p style={{ marginBottom: '1rem' }}>Drag and drop your CSV file here, or</p>
        <Button variant="secondary">
          <label style={{ cursor: 'pointer' }}>
            Browse Files
            <input type="file" accept=".csv,.xlsx,.xls" hidden onChange={onFileUpload} />
          </label>
        </Button>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '1rem' }}>
          Supported formats: CSV, Excel (.xlsx, .xls)
        </p>
      </div>

      {/* File Info */}
      {config.file && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '1rem',
          background: 'var(--success-light)',
          borderRadius: 'var(--radius-md)',
          marginTop: '1rem',
        }}>
          <Icon name="file" />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 500 }}>{config.file.name}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {(config.file.size / 1024).toFixed(0)} KB
            </div>
          </div>
          <Icon name="check" style={{ color: 'var(--success)' }} />
        </div>
      )}

      {/* Download Template */}
      <div style={{ marginTop: '1.5rem' }}>
        <p style={{ fontSize: '0.875rem', marginBottom: '0.5rem' }}>Need a template?</p>
        <Button variant="ghost" size="sm">
          <Icon name="download" size={14} /> Download {config.objectType} Template
        </Button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
        <Button variant="secondary" onClick={onBack}>Back</Button>
      </div>
    </div>
  );
};

// ============================================================================
// STEP 3: MAP FIELDS
// ============================================================================

const Step3MapFields = ({ config, setConfig, onBack, onNext }) => {
  const availableFields = getFieldsForObject(config.objectType);
  const csvHeaders = Object.keys(config.mappings).length > 0 
    ? Object.keys(config.mappings) 
    : ['Name', 'Email', 'Phone', 'Company'];

  const updateMapping = (header, field) => {
    setConfig({
      ...config,
      mappings: { ...config.mappings, [header]: field }
    });
  };

  return (
    <div>
      <h3 style={{ marginBottom: '0.5rem' }}>Map your columns to {config.objectType} fields</h3>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
        We've auto-mapped some fields. Review and adjust as needed.
      </p>

      <div className="table-container" style={{ maxHeight: 300, overflow: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>CSV Column</th>
              <th>Sample Data</th>
              <th>Map To</th>
            </tr>
          </thead>
          <tbody>
            {csvHeaders.map((header, i) => (
              <tr key={header}>
                <td style={{ fontWeight: 500 }}>{header}</td>
                <td style={{ color: 'var(--text-muted)' }}>
                  {config.preview[0]?.[header] || 'Sample value'}
                </td>
                <td>
                  <Select
                    value={config.mappings[header] || ''}
                    onChange={(e) => updateMapping(header, e.target.value)}
                    options={[
                      { value: '', label: '-- Do not import --' },
                      ...availableFields.map(f => ({ value: f.name, label: f.label }))
                    ]}
                    style={{ width: '100%' }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
        <Button variant="secondary" onClick={onBack}>Back</Button>
        <Button onClick={onNext}>Next</Button>
      </div>
    </div>
  );
};

// ============================================================================
// STEP 4: REVIEW & IMPORT
// ============================================================================

const Step4Review = ({ config, setConfig, onBack, onImport, importing }) => {
  const mappedFields = Object.entries(config.mappings).filter(([_, v]) => v);

  return (
    <div>
      <h3 style={{ marginBottom: '1.5rem' }}>Review and confirm import</h3>

      {/* Summary */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(3, 1fr)', 
        gap: '1rem',
        marginBottom: '1.5rem',
      }}>
        <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Object</div>
          <div style={{ fontWeight: 600 }}>{config.objectType}</div>
        </div>
        <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Records</div>
          <div style={{ fontWeight: 600 }}>{config.preview.length}</div>
        </div>
        <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Fields Mapped</div>
          <div style={{ fontWeight: 600 }}>{mappedFields.length}</div>
        </div>
      </div>

      {/* Options */}
      <div style={{ 
        padding: '1rem', 
        background: 'var(--bg-secondary)', 
        borderRadius: 'var(--radius-lg)',
        marginBottom: '1.5rem',
      }}>
        <h4 style={{ marginBottom: '1rem' }}>Import Options</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <Checkbox
            label="Skip duplicate records (based on matching fields)"
            checked={config.options.skipDuplicates}
            onChange={(e) => setConfig({
              ...config,
              options: { ...config.options, skipDuplicates: e.target.checked }
            })}
          />
          <Checkbox
            label="Update existing records if match found"
            checked={config.options.updateExisting}
            onChange={(e) => setConfig({
              ...config,
              options: { ...config.options, updateExisting: e.target.checked }
            })}
          />
          <Checkbox
            label="Trigger automation workflows"
            checked={config.options.triggerWorkflows}
            onChange={(e) => setConfig({
              ...config,
              options: { ...config.options, triggerWorkflows: e.target.checked }
            })}
          />
        </div>
      </div>

      {/* Preview */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h4 style={{ marginBottom: '0.5rem' }}>Data Preview</h4>
        <div className="table-container" style={{ maxHeight: 200, overflow: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                {mappedFields.map(([header, field]) => (
                  <th key={field}>{field}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {config.preview.slice(0, 5).map((row, i) => (
                <tr key={i}>
                  {mappedFields.map(([header, field]) => (
                    <td key={field}>{row[header]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
          Showing first 5 of {config.preview.length} records
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Button variant="secondary" onClick={onBack}>Back</Button>
        <Button onClick={onImport} loading={importing}>
          <Icon name="upload" size={14} /> Start Import
        </Button>
      </div>
    </div>
  );
};

// ============================================================================
// EXPORT WIZARD
// ============================================================================

export const ExportWizard = ({ isOpen, onClose, objectType, filters = {} }) => {
  const toast = useToast();
  const [config, setConfig] = useState({
    objectType: objectType || 'Account',
    format: 'csv',
    fields: [],
    filters: filters,
    includeRelated: false,
  });
  const [exporting, setExporting] = useState(false);

  const availableFields = getFieldsForObject(config.objectType);

  const handleExport = async () => {
    setExporting(true);
    try {
      // Simulate export
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast.success('Export complete! Downloading file...');
      onClose();
    } catch (err) {
      toast.error('Export failed');
    } finally {
      setExporting(false);
    }
  };

  const toggleField = (fieldName) => {
    const fields = config.fields.includes(fieldName)
      ? config.fields.filter(f => f !== fieldName)
      : [...config.fields, fieldName];
    setConfig({ ...config, fields });
  };

  const selectAll = () => {
    setConfig({ ...config, fields: availableFields.map(f => f.name) });
  };

  const selectNone = () => {
    setConfig({ ...config, fields: [] });
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Export Data" size="lg">
      <div>
        {/* Object Selection */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
            Export Object
          </label>
          <Select
            value={config.objectType}
            onChange={(e) => setConfig({ ...config, objectType: e.target.value, fields: [] })}
            options={[
              { value: 'Account', label: 'Accounts' },
              { value: 'Contact', label: 'Contacts' },
              { value: 'Lead', label: 'Leads' },
              { value: 'Opportunity', label: 'Opportunities' },
              { value: 'Case', label: 'Cases' },
            ]}
          />
        </div>

        {/* Format Selection */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
            Export Format
          </label>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            {[
              { value: 'csv', label: 'CSV', icon: 'file' },
              { value: 'xlsx', label: 'Excel', icon: 'fileSpreadsheet' },
              { value: 'json', label: 'JSON', icon: 'code' },
            ].map(format => (
              <Button
                key={format.value}
                variant={config.format === format.value ? 'primary' : 'secondary'}
                onClick={() => setConfig({ ...config, format: format.value })}
              >
                <Icon name={format.icon} size={14} /> {format.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Field Selection */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <label style={{ fontWeight: 500 }}>
              Select Fields ({config.fields.length} selected)
            </label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Button variant="ghost" size="sm" onClick={selectAll}>Select All</Button>
              <Button variant="ghost" size="sm" onClick={selectNone}>Select None</Button>
            </div>
          </div>
          <div style={{ 
            border: '1px solid var(--border-color)', 
            borderRadius: 'var(--radius-lg)',
            maxHeight: 200,
            overflow: 'auto',
            padding: '0.5rem',
          }}>
            {availableFields.map(field => (
              <label
                key={field.name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.5rem',
                  cursor: 'pointer',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <input
                  type="checkbox"
                  checked={config.fields.includes(field.name)}
                  onChange={() => toggleField(field.name)}
                />
                <span style={{ fontSize: '0.875rem' }}>{field.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Options */}
        <div style={{ marginBottom: '1.5rem' }}>
          <Checkbox
            label="Include related records"
            checked={config.includeRelated}
            onChange={(e) => setConfig({ ...config, includeRelated: e.target.checked })}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleExport} loading={exporting} disabled={config.fields.length === 0}>
            <Icon name="download" size={14} /> Export {config.format.toUpperCase()}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

// ============================================================================
// HELPERS
// ============================================================================

function getFieldsForObject(objectType) {
  const fields = {
    Account: [
      { name: 'name', label: 'Account Name' },
      { name: 'type', label: 'Type' },
      { name: 'industry', label: 'Industry' },
      { name: 'website', label: 'Website' },
      { name: 'phone', label: 'Phone' },
      { name: 'annual_revenue', label: 'Annual Revenue' },
      { name: 'employees', label: 'Employees' },
      { name: 'billing_street', label: 'Billing Street' },
      { name: 'billing_city', label: 'Billing City' },
      { name: 'billing_state', label: 'Billing State' },
    ],
    Contact: [
      { name: 'first_name', label: 'First Name' },
      { name: 'last_name', label: 'Last Name' },
      { name: 'email', label: 'Email' },
      { name: 'phone', label: 'Phone' },
      { name: 'title', label: 'Title' },
      { name: 'department', label: 'Department' },
      { name: 'account_id', label: 'Account' },
    ],
    Lead: [
      { name: 'first_name', label: 'First Name' },
      { name: 'last_name', label: 'Last Name' },
      { name: 'company', label: 'Company' },
      { name: 'email', label: 'Email' },
      { name: 'phone', label: 'Phone' },
      { name: 'status', label: 'Status' },
      { name: 'lead_source', label: 'Lead Source' },
      { name: 'rating', label: 'Rating' },
    ],
    Opportunity: [
      { name: 'name', label: 'Opportunity Name' },
      { name: 'amount', label: 'Amount' },
      { name: 'stage', label: 'Stage' },
      { name: 'close_date', label: 'Close Date' },
      { name: 'probability', label: 'Probability' },
      { name: 'type', label: 'Type' },
      { name: 'account_id', label: 'Account' },
    ],
    Case: [
      { name: 'subject', label: 'Subject' },
      { name: 'status', label: 'Status' },
      { name: 'priority', label: 'Priority' },
      { name: 'origin', label: 'Origin' },
      { name: 'description', label: 'Description' },
      { name: 'account_id', label: 'Account' },
    ],
    Product: [
      { name: 'name', label: 'Product Name' },
      { name: 'product_code', label: 'Product Code' },
      { name: 'family', label: 'Product Family' },
      { name: 'unit_price', label: 'Unit Price' },
      { name: 'description', label: 'Description' },
    ],
  };

  return fields[objectType] || [];
}

function findMatchingField(header, objectType) {
  const fields = getFieldsForObject(objectType);
  const normalized = header.toLowerCase().replace(/[^a-z]/g, '');
  
  const match = fields.find(f => {
    const fieldNormalized = f.label.toLowerCase().replace(/[^a-z]/g, '');
    const nameNormalized = f.name.toLowerCase().replace(/[^a-z]/g, '');
    return normalized === fieldNormalized || normalized === nameNormalized;
  });

  return match?.name || null;
}

function generateMockPreview(objectType) {
  const data = {
    Account: {
      headers: ['Name', 'Type', 'Industry', 'Phone', 'Website'],
      rows: [
        { Name: 'Acme Corp', Type: 'Customer', Industry: 'Technology', Phone: '555-0100', Website: 'acme.com' },
        { Name: 'TechStart', Type: 'Prospect', Industry: 'Technology', Phone: '555-0101', Website: 'techstart.io' },
        { Name: 'Global Inc', Type: 'Customer', Industry: 'Finance', Phone: '555-0102', Website: 'global.com' },
      ],
    },
    Contact: {
      headers: ['First Name', 'Last Name', 'Email', 'Phone', 'Title'],
      rows: [
        { 'First Name': 'John', 'Last Name': 'Smith', Email: 'john@example.com', Phone: '555-1001', Title: 'CEO' },
        { 'First Name': 'Sarah', 'Last Name': 'Johnson', Email: 'sarah@example.com', Phone: '555-1002', Title: 'CTO' },
      ],
    },
    Lead: {
      headers: ['First Name', 'Last Name', 'Company', 'Email', 'Status'],
      rows: [
        { 'First Name': 'David', 'Last Name': 'Lee', Company: 'StartupXYZ', Email: 'david@startup.com', Status: 'New' },
        { 'First Name': 'Lisa', 'Last Name': 'Chen', Company: 'InnovateCo', Email: 'lisa@innovate.com', Status: 'Working' },
      ],
    },
  };

  return data[objectType] || data.Account;
}

export default ImportWizard;
