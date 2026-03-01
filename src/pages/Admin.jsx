// ============================================================================
// NEXUS CRM/ERP - ADMIN CONSOLE PAGE
// System administration and configuration
// ============================================================================

import React, { useState } from 'react';
import { useQuery, useToast, useMutation } from '../hooks';
import { adminService, usersService } from '../services/api';
import { 
  Icon, Button, Card, CardHeader, CardBody, Badge, 
  Spinner, EmptyState, Modal, Input, Select, Tabs, Avatar,
  Table, Pagination
} from '../components/ui';

const AdminConsolePage = () => {
  const [activeSection, setActiveSection] = useState('users');
  const toast = useToast();

  const sections = [
    { key: 'users', label: 'Users', icon: 'users' },
    { key: 'roles', label: 'Roles & Permissions', icon: 'shield' },
    { key: 'objects', label: 'Object Manager', icon: 'database' },
    { key: 'security', label: 'Security', icon: 'lock' },
    { key: 'audit', label: 'Audit Trail', icon: 'eye' },
    { key: 'storage', label: 'Storage', icon: 'hardDrive' },
    { key: 'integrations', label: 'Integrations', icon: 'link' },
    { key: 'email', label: 'Email Settings', icon: 'mail' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1><Icon name="settings" /> Admin Console</h1>
          <p>Manage system settings and configurations</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '1.5rem' }}>
        {/* Sidebar Navigation */}
        <Card>
          <CardBody style={{ padding: '0.5rem' }}>
            {sections.map((section) => (
              <div
                key={section.key}
                onClick={() => setActiveSection(section.key)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem 1rem',
                  margin: '0.25rem',
                  borderRadius: 'var(--radius-lg)',
                  cursor: 'pointer',
                  background: activeSection === section.key ? 'var(--primary-light)' : 'transparent',
                  color: activeSection === section.key ? 'var(--primary)' : 'var(--text-primary)',
                  fontWeight: activeSection === section.key ? 600 : 400,
                }}
              >
                <Icon name={section.icon} size={18} />
                <span>{section.label}</span>
              </div>
            ))}
          </CardBody>
        </Card>

        {/* Content */}
        <div>
          {activeSection === 'users' && <UsersSection />}
          {activeSection === 'roles' && <RolesSection />}
          {activeSection === 'objects' && <ObjectManagerSection />}
          {activeSection === 'security' && <SecuritySection />}
          {activeSection === 'audit' && <AuditTrailSection />}
          {activeSection === 'storage' && <StorageSection />}
          {activeSection === 'integrations' && <IntegrationsSection />}
          {activeSection === 'email' && <EmailSettingsSection />}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// USERS SECTION
// ============================================================================

const UsersSection = () => {
  const toast = useToast();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [page, setPage] = useState(1);

  const { data, loading, refetch } = useQuery(
    () => usersService.list({ page, limit: 10 }),
    [page]
  );

  const users = data?.data || [];
  const total = data?.meta?.total || 0;

  // Mock users for demo
  const mockUsers = [
    { id: 1, first_name: 'John', last_name: 'Admin', email: 'admin@nexuscrm.com', role: 'System Administrator', is_active: true, last_login: '2026-01-30T10:30:00Z' },
    { id: 2, first_name: 'Sarah', last_name: 'Sales', email: 'sarah@nexuscrm.com', role: 'Sales Manager', is_active: true, last_login: '2026-01-30T09:15:00Z' },
    { id: 3, first_name: 'Mike', last_name: 'Support', email: 'mike@nexuscrm.com', role: 'Support Agent', is_active: true, last_login: '2026-01-29T16:45:00Z' },
    { id: 4, first_name: 'Emily', last_name: 'Marketing', email: 'emily@nexuscrm.com', role: 'Marketing User', is_active: false, last_login: '2026-01-15T11:00:00Z' },
  ];

  const displayUsers = users.length > 0 ? users : mockUsers;

  return (
    <Card>
      <CardHeader title="User Management">
        <Button onClick={() => setShowCreateModal(true)}>
          <Icon name="plus" /> New User
        </Button>
      </CardHeader>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Last Login</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {displayUsers.map((user) => (
              <tr key={user.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Avatar name={`${user.first_name} ${user.last_name}`} size="sm" />
                    <span style={{ fontWeight: 500 }}>{user.first_name} {user.last_name}</span>
                  </div>
                </td>
                <td>{user.email}</td>
                <td><Badge variant="primary">{user.role}</Badge></td>
                <td>
                  <Badge variant={user.is_active ? 'success' : 'gray'}>
                    {user.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </td>
                <td style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  {user.last_login ? new Date(user.last_login).toLocaleString() : 'Never'}
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.25rem' }}>
                    <Button variant="ghost" size="sm"><Icon name="edit" size={14} /></Button>
                    <Button variant="ghost" size="sm"><Icon name="key" size={14} /></Button>
                    <Button variant="ghost" size="sm"><Icon name="trash" size={14} /></Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ padding: '1rem', borderTop: '1px solid var(--border-color)' }}>
        <Pagination
          page={page}
          totalPages={Math.ceil(total / 10) || 1}
          onPageChange={setPage}
          totalItems={total || displayUsers.length}
        />
      </div>

      {/* Create User Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New User"
      >
        <CreateUserForm
          onSave={() => {
            setShowCreateModal(false);
            toast.success('User created');
            refetch();
          }}
          onCancel={() => setShowCreateModal(false)}
        />
      </Modal>
    </Card>
  );
};

const CreateUserForm = ({ onSave, onCancel }) => {
  const [values, setValues] = useState({
    first_name: '',
    last_name: '',
    email: '',
    role: 'Standard User',
    send_welcome_email: true,
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(); }}>
      <div className="grid-2" style={{ gap: '1rem' }}>
        <Input
          label="First Name *"
          value={values.first_name}
          onChange={(e) => setValues({ ...values, first_name: e.target.value })}
          required
        />
        <Input
          label="Last Name *"
          value={values.last_name}
          onChange={(e) => setValues({ ...values, last_name: e.target.value })}
          required
        />
      </div>
      <Input
        label="Email *"
        type="email"
        value={values.email}
        onChange={(e) => setValues({ ...values, email: e.target.value })}
        required
        style={{ marginTop: '1rem' }}
      />
      <Select
        label="Role"
        value={values.role}
        onChange={(e) => setValues({ ...values, role: e.target.value })}
        options={['System Administrator', 'Sales Manager', 'Sales User', 'Support Agent', 'Marketing User', 'Standard User']}
        style={{ marginTop: '1rem' }}
      />
      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem' }}>
        <input
          type="checkbox"
          checked={values.send_welcome_email}
          onChange={(e) => setValues({ ...values, send_welcome_email: e.target.checked })}
        />
        <span style={{ fontSize: '0.875rem' }}>Send welcome email with login instructions</span>
      </label>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit">Create User</Button>
      </div>
    </form>
  );
};

// ============================================================================
// ROLES SECTION
// ============================================================================

const RolesSection = () => {
  const roles = [
    { name: 'System Administrator', users: 2, permissions: 'Full Access', description: 'Complete system access' },
    { name: 'Sales Manager', users: 5, permissions: 'Sales + Reports', description: 'Manage sales team and view reports' },
    { name: 'Sales User', users: 15, permissions: 'Sales Objects', description: 'Access to leads, contacts, opportunities' },
    { name: 'Support Agent', users: 8, permissions: 'Cases + Knowledge', description: 'Manage support cases' },
    { name: 'Marketing User', users: 3, permissions: 'Campaigns + Leads', description: 'Manage marketing campaigns' },
    { name: 'Standard User', users: 12, permissions: 'Read Only', description: 'View-only access' },
  ];

  return (
    <Card>
      <CardHeader title="Roles & Permissions">
        <Button><Icon name="plus" /> New Role</Button>
      </CardHeader>

      <div style={{ padding: '1rem' }}>
        {roles.map((role, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '1rem',
              background: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-lg)',
              marginBottom: '0.5rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{
                width: 40,
                height: 40,
                borderRadius: 'var(--radius-lg)',
                background: 'var(--primary-light)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <Icon name="shield" />
              </div>
              <div>
                <div style={{ fontWeight: 600 }}>{role.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{role.description}</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Badge variant="gray">{role.users} users</Badge>
              <Badge variant="info">{role.permissions}</Badge>
              <Button variant="ghost" size="sm"><Icon name="edit" size={14} /></Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

// ============================================================================
// OBJECT MANAGER SECTION
// ============================================================================

const ObjectManagerSection = () => {
  const objects = [
    { name: 'Account', apiName: 'accounts', fields: 45, records: 1250, custom: false },
    { name: 'Contact', apiName: 'contacts', fields: 38, records: 4500, custom: false },
    { name: 'Lead', apiName: 'leads', fields: 32, records: 2100, custom: false },
    { name: 'Opportunity', apiName: 'opportunities', fields: 28, records: 890, custom: false },
    { name: 'Case', apiName: 'cases', fields: 35, records: 1800, custom: false },
    { name: 'Task', apiName: 'tasks', fields: 22, records: 5600, custom: false },
    { name: 'Custom_Project__c', apiName: 'custom_projects', fields: 15, records: 120, custom: true },
  ];

  return (
    <Card>
      <CardHeader title="Object Manager">
        <Button><Icon name="plus" /> New Custom Object</Button>
      </CardHeader>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Object</th>
              <th>API Name</th>
              <th>Fields</th>
              <th>Records</th>
              <th>Type</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {objects.map((obj, i) => (
              <tr key={i}>
                <td style={{ fontWeight: 500 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Icon name="database" size={16} />
                    {obj.name}
                  </div>
                </td>
                <td><code style={{ fontSize: '0.75rem', background: 'var(--bg-tertiary)', padding: '0.25rem 0.5rem', borderRadius: 'var(--radius-sm)' }}>{obj.apiName}</code></td>
                <td>{obj.fields}</td>
                <td>{obj.records.toLocaleString()}</td>
                <td>
                  <Badge variant={obj.custom ? 'warning' : 'gray'}>
                    {obj.custom ? 'Custom' : 'Standard'}
                  </Badge>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.25rem' }}>
                    <Button variant="ghost" size="sm"><Icon name="eye" size={14} /></Button>
                    <Button variant="ghost" size="sm"><Icon name="edit" size={14} /></Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

// ============================================================================
// SECURITY SECTION
// ============================================================================

const SecuritySection = () => {
  const [settings, setSettings] = useState({
    password_min_length: 8,
    password_require_special: true,
    password_require_number: true,
    password_expiry_days: 90,
    session_timeout_minutes: 30,
    mfa_required: false,
    ip_restrictions: false,
    login_ip_ranges: '',
  });

  return (
    <Card>
      <CardHeader title="Security Settings" />
      <CardBody>
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {/* Password Policy */}
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>Password Policy</h3>
            <div className="grid-2" style={{ gap: '1rem' }}>
              <Input
                label="Minimum Password Length"
                type="number"
                value={settings.password_min_length}
                onChange={(e) => setSettings({ ...settings, password_min_length: e.target.value })}
              />
              <Input
                label="Password Expiry (days)"
                type="number"
                value={settings.password_expiry_days}
                onChange={(e) => setSettings({ ...settings, password_expiry_days: e.target.value })}
              />
            </div>
            <div style={{ display: 'flex', gap: '2rem', marginTop: '1rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="checkbox"
                  checked={settings.password_require_special}
                  onChange={(e) => setSettings({ ...settings, password_require_special: e.target.checked })}
                />
                Require special character
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="checkbox"
                  checked={settings.password_require_number}
                  onChange={(e) => setSettings({ ...settings, password_require_number: e.target.checked })}
                />
                Require number
              </label>
            </div>
          </div>

          {/* Session Settings */}
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>Session Settings</h3>
            <Input
              label="Session Timeout (minutes)"
              type="number"
              value={settings.session_timeout_minutes}
              onChange={(e) => setSettings({ ...settings, session_timeout_minutes: e.target.value })}
              style={{ maxWidth: 200 }}
            />
          </div>

          {/* MFA */}
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>Multi-Factor Authentication</h3>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input
                type="checkbox"
                checked={settings.mfa_required}
                onChange={(e) => setSettings({ ...settings, mfa_required: e.target.checked })}
              />
              Require MFA for all users
            </label>
          </div>

          {/* IP Restrictions */}
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>IP Restrictions</h3>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <input
                type="checkbox"
                checked={settings.ip_restrictions}
                onChange={(e) => setSettings({ ...settings, ip_restrictions: e.target.checked })}
              />
              Enable IP restrictions
            </label>
            {settings.ip_restrictions && (
              <Input
                label="Allowed IP Ranges (comma separated)"
                value={settings.login_ip_ranges}
                onChange={(e) => setSettings({ ...settings, login_ip_ranges: e.target.value })}
                placeholder="e.g., 192.168.1.0/24, 10.0.0.0/8"
              />
            )}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem' }}>
          <Button>Save Security Settings</Button>
        </div>
      </CardBody>
    </Card>
  );
};

// ============================================================================
// AUDIT TRAIL SECTION
// ============================================================================

const AuditTrailSection = () => {
  const auditLogs = [
    { timestamp: '2026-01-30T10:30:00Z', user: 'John Admin', action: 'Login', details: 'Successful login from 192.168.1.100', ip: '192.168.1.100' },
    { timestamp: '2026-01-30T10:25:00Z', user: 'Sarah Sales', action: 'Update', details: 'Updated Opportunity: Acme Corp Deal', ip: '192.168.1.101' },
    { timestamp: '2026-01-30T10:20:00Z', user: 'Mike Support', action: 'Create', details: 'Created Case: CASE-001234', ip: '192.168.1.102' },
    { timestamp: '2026-01-30T10:15:00Z', user: 'John Admin', action: 'Delete', details: 'Deleted User: inactive@example.com', ip: '192.168.1.100' },
    { timestamp: '2026-01-30T10:10:00Z', user: 'System', action: 'Export', details: 'Data export completed: Accounts', ip: 'System' },
  ];

  return (
    <Card>
      <CardHeader title="Audit Trail">
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Select options={['All Actions', 'Login', 'Create', 'Update', 'Delete', 'Export']} style={{ width: 150 }} />
          <Input type="date" style={{ width: 150 }} />
          <Button variant="secondary"><Icon name="download" /> Export</Button>
        </div>
      </CardHeader>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>User</th>
              <th>Action</th>
              <th>Details</th>
              <th>IP Address</th>
            </tr>
          </thead>
          <tbody>
            {auditLogs.map((log, i) => (
              <tr key={i}>
                <td style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  {new Date(log.timestamp).toLocaleString()}
                </td>
                <td>{log.user}</td>
                <td>
                  <Badge variant={getActionVariant(log.action)}>{log.action}</Badge>
                </td>
                <td style={{ fontSize: '0.8125rem' }}>{log.details}</td>
                <td><code style={{ fontSize: '0.75rem' }}>{log.ip}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

// ============================================================================
// STORAGE SECTION
// ============================================================================

const StorageSection = () => {
  const storageData = {
    total: 50 * 1024 * 1024 * 1024, // 50 GB
    used: 12.5 * 1024 * 1024 * 1024, // 12.5 GB
    files: 8.2 * 1024 * 1024 * 1024,
    database: 3.1 * 1024 * 1024 * 1024,
    backups: 1.2 * 1024 * 1024 * 1024,
  };

  const formatBytes = (bytes) => {
    if (bytes >= 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / 1024).toFixed(1)} KB`;
  };

  const usedPercent = (storageData.used / storageData.total) * 100;

  return (
    <Card>
      <CardHeader title="Storage Usage" />
      <CardBody>
        {/* Overall Usage */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span>Total Storage Used</span>
            <span style={{ fontWeight: 600 }}>{formatBytes(storageData.used)} / {formatBytes(storageData.total)}</span>
          </div>
          <div className="progress" style={{ height: 12 }}>
            <div 
              className="progress-bar" 
              style={{ 
                width: `${usedPercent}%`,
                background: usedPercent > 80 ? 'var(--danger)' : usedPercent > 60 ? 'var(--warning)' : 'var(--primary)'
              }} 
            />
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            {(100 - usedPercent).toFixed(1)}% available
          </div>
        </div>

        {/* Breakdown */}
        <div className="grid-3" style={{ gap: '1rem' }}>
          <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)' }}>
            <Icon name="file" size={24} style={{ color: 'var(--primary)', marginBottom: '0.5rem' }} />
            <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{formatBytes(storageData.files)}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Files & Attachments</div>
          </div>
          <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)' }}>
            <Icon name="database" size={24} style={{ color: 'var(--success)', marginBottom: '0.5rem' }} />
            <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{formatBytes(storageData.database)}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Database</div>
          </div>
          <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)' }}>
            <Icon name="hardDrive" size={24} style={{ color: 'var(--warning)', marginBottom: '0.5rem' }} />
            <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{formatBytes(storageData.backups)}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Backups</div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '2rem' }}>
          <Button variant="secondary"><Icon name="trash" /> Clean Up Storage</Button>
          <Button><Icon name="plus" /> Upgrade Storage</Button>
        </div>
      </CardBody>
    </Card>
  );
};

// ============================================================================
// INTEGRATIONS SECTION
// ============================================================================

const IntegrationsSection = () => {
  const integrations = [
    { name: 'Slack', icon: '💬', status: 'connected', lastSync: '2 min ago' },
    { name: 'Google Workspace', icon: '📧', status: 'connected', lastSync: '5 min ago' },
    { name: 'Microsoft 365', icon: '📊', status: 'disconnected', lastSync: null },
    { name: 'Zoom', icon: '🎥', status: 'connected', lastSync: '1 hour ago' },
    { name: 'Salesforce', icon: '☁️', status: 'disconnected', lastSync: null },
    { name: 'HubSpot', icon: '🧡', status: 'disconnected', lastSync: null },
    { name: 'Stripe', icon: '💳', status: 'connected', lastSync: '10 min ago' },
    { name: 'QuickBooks', icon: '📗', status: 'disconnected', lastSync: null },
  ];

  return (
    <Card>
      <CardHeader title="Integrations">
        <Button><Icon name="plus" /> Add Integration</Button>
      </CardHeader>

      <div style={{ padding: '1rem' }}>
        <div className="grid-2" style={{ gap: '1rem' }}>
          {integrations.map((int, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1rem',
                background: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-color)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span style={{ fontSize: '1.5rem' }}>{int.icon}</span>
                <div>
                  <div style={{ fontWeight: 500 }}>{int.name}</div>
                  {int.lastSync && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Last sync: {int.lastSync}
                    </div>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Badge variant={int.status === 'connected' ? 'success' : 'gray'}>
                  {int.status === 'connected' ? 'Connected' : 'Not Connected'}
                </Badge>
                <Button variant={int.status === 'connected' ? 'secondary' : 'primary'} size="sm">
                  {int.status === 'connected' ? 'Configure' : 'Connect'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

// ============================================================================
// EMAIL SETTINGS SECTION
// ============================================================================

const EmailSettingsSection = () => {
  const [settings, setSettings] = useState({
    smtp_host: 'smtp.example.com',
    smtp_port: '587',
    smtp_user: 'notifications@nexuscrm.com',
    smtp_encryption: 'TLS',
    from_name: 'Nexus CRM',
    from_email: 'noreply@nexuscrm.com',
  });

  return (
    <Card>
      <CardHeader title="Email Settings" />
      <CardBody>
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {/* SMTP Settings */}
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>SMTP Configuration</h3>
            <div className="grid-2" style={{ gap: '1rem' }}>
              <Input
                label="SMTP Host"
                value={settings.smtp_host}
                onChange={(e) => setSettings({ ...settings, smtp_host: e.target.value })}
              />
              <Input
                label="SMTP Port"
                value={settings.smtp_port}
                onChange={(e) => setSettings({ ...settings, smtp_port: e.target.value })}
              />
              <Input
                label="SMTP Username"
                value={settings.smtp_user}
                onChange={(e) => setSettings({ ...settings, smtp_user: e.target.value })}
              />
              <Input
                label="SMTP Password"
                type="password"
                placeholder="••••••••"
              />
            </div>
            <Select
              label="Encryption"
              value={settings.smtp_encryption}
              onChange={(e) => setSettings({ ...settings, smtp_encryption: e.target.value })}
              options={['None', 'SSL', 'TLS']}
              style={{ marginTop: '1rem', maxWidth: 200 }}
            />
          </div>

          {/* Sender Info */}
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>Default Sender</h3>
            <div className="grid-2" style={{ gap: '1rem' }}>
              <Input
                label="From Name"
                value={settings.from_name}
                onChange={(e) => setSettings({ ...settings, from_name: e.target.value })}
              />
              <Input
                label="From Email"
                type="email"
                value={settings.from_email}
                onChange={(e) => setSettings({ ...settings, from_email: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
          <Button variant="secondary"><Icon name="mail" /> Send Test Email</Button>
          <Button>Save Email Settings</Button>
        </div>
      </CardBody>
    </Card>
  );
};

// ============================================================================
// HELPERS
// ============================================================================

function getActionVariant(action) {
  const variants = {
    'Login': 'info',
    'Create': 'success',
    'Update': 'warning',
    'Delete': 'danger',
    'Export': 'primary',
  };
  return variants[action] || 'gray';
}

export default AdminConsolePage;
