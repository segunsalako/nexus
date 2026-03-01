// ============================================================================
// NEXUS CRM/ERP - ADMIN CONSOLE
// System administration pages
// ============================================================================

import React, { useState } from 'react';
import { useQuery, useMutation, useModal, useToast } from '../hooks';
import { usersService, adminService } from '../services/api';
import { 
  Icon, Button, Card, CardHeader, CardBody, Badge, Avatar,
  Modal, Input, Select, Checkbox, Tabs, Spinner, EmptyState,
  Table, Pagination
} from '../components/ui';

// ============================================================================
// ADMIN CONSOLE MAIN
// ============================================================================

export const AdminConsole = () => {
  const [activeSection, setActiveSection] = useState('users');

  const sections = [
    { key: 'users', label: 'Users', icon: 'users' },
    { key: 'roles', label: 'Roles & Profiles', icon: 'shield' },
    { key: 'permissions', label: 'Permissions', icon: 'lock' },
    { key: 'objects', label: 'Objects & Fields', icon: 'database' },
    { key: 'security', label: 'Security', icon: 'shield' },
    { key: 'email', label: 'Email Settings', icon: 'mail' },
    { key: 'storage', label: 'Storage', icon: 'hardDrive' },
    { key: 'audit', label: 'Audit Log', icon: 'fileText' },
    { key: 'system', label: 'System Info', icon: 'settings' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1><Icon name="settings" /> Admin Console</h1>
          <p>Manage users, permissions, and system settings</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1.5rem' }}>
        {/* Sidebar */}
        <Card style={{ width: 240, flexShrink: 0 }}>
          <CardBody style={{ padding: '0.5rem' }}>
            {sections.map(section => (
              <div
                key={section.key}
                onClick={() => setActiveSection(section.key)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  background: activeSection === section.key ? 'var(--primary-light)' : 'transparent',
                  color: activeSection === section.key ? 'var(--primary)' : 'var(--text-primary)',
                  fontWeight: activeSection === section.key ? 500 : 400,
                  marginBottom: '0.25rem',
                }}
              >
                <Icon name={section.icon} size={18} />
                <span style={{ fontSize: '0.875rem' }}>{section.label}</span>
              </div>
            ))}
          </CardBody>
        </Card>

        {/* Content */}
        <div style={{ flex: 1 }}>
          {activeSection === 'users' && <UsersSection />}
          {activeSection === 'roles' && <RolesSection />}
          {activeSection === 'permissions' && <PermissionsSection />}
          {activeSection === 'objects' && <ObjectsSection />}
          {activeSection === 'security' && <SecuritySection />}
          {activeSection === 'email' && <EmailSection />}
          {activeSection === 'storage' && <StorageSection />}
          {activeSection === 'audit' && <AuditSection />}
          {activeSection === 'system' && <SystemSection />}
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
  const createModal = useModal();
  const [search, setSearch] = useState('');

  const { data, loading, refetch } = useQuery(() => usersService.list({ limit: 50 }), []);
  const users = data?.data || [];

  const filteredUsers = users.filter(u =>
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.first_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.last_name?.toLowerCase().includes(search.toLowerCase())
  );

  const deactivateUser = useMutation(
    (id) => usersService.deactivate(id),
    {
      onSuccess: () => {
        toast.success('User deactivated');
        refetch();
      }
    }
  );

  return (
    <Card>
      <CardHeader title="Users">
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Input
            icon="search"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 250 }}
          />
          <Button onClick={() => createModal.open()}>
            <Icon name="plus" /> Add User
          </Button>
        </div>
      </CardHeader>

      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center' }}><Spinner /></div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Profile</th>
                <th>Status</th>
                <th>Last Login</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(user => (
                <tr key={user.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <Avatar name={`${user.first_name} ${user.last_name}`} size="sm" />
                      <div>
                        <div style={{ fontWeight: 500 }}>{user.first_name} {user.last_name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.title}</div>
                      </div>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td>{user.role?.name || 'User'}</td>
                  <td>{user.profile?.name || 'Standard'}</td>
                  <td>
                    <Badge variant={user.is_active ? 'success' : 'gray'}>
                      {user.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                    {user.last_login ? new Date(user.last_login).toLocaleDateString() : 'Never'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      <Button variant="ghost" size="sm"><Icon name="edit" size={14} /></Button>
                      <Button variant="ghost" size="sm"><Icon name="key" size={14} /></Button>
                      {user.is_active && (
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => deactivateUser.mutate(user.id)}
                        >
                          <Icon name="userX" size={14} />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create User Modal */}
      <Modal isOpen={createModal.isOpen} onClose={createModal.close} title="Add User">
        <CreateUserForm
          onSave={async (data) => {
            await usersService.create(data);
            toast.success('User created');
            createModal.close();
            refetch();
          }}
          onCancel={createModal.close}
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
    username: '',
    role_id: '',
    profile_id: '',
    send_welcome_email: true,
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(values);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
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
        <Input
          label="Email *"
          type="email"
          value={values.email}
          onChange={(e) => setValues({ ...values, email: e.target.value })}
          required
        />
        <Input
          label="Username *"
          value={values.username}
          onChange={(e) => setValues({ ...values, username: e.target.value })}
          required
        />
        <Select
          label="Role"
          value={values.role_id}
          onChange={(e) => setValues({ ...values, role_id: e.target.value })}
          options={[
            { value: '', label: 'Select role...' },
            { value: 'admin', label: 'Administrator' },
            { value: 'manager', label: 'Manager' },
            { value: 'user', label: 'Standard User' },
          ]}
        />
        <Select
          label="Profile"
          value={values.profile_id}
          onChange={(e) => setValues({ ...values, profile_id: e.target.value })}
          options={[
            { value: '', label: 'Select profile...' },
            { value: 'system_admin', label: 'System Administrator' },
            { value: 'sales_user', label: 'Sales User' },
            { value: 'service_user', label: 'Service User' },
            { value: 'marketing_user', label: 'Marketing User' },
          ]}
        />
      </div>
      <div style={{ marginTop: '1rem' }}>
        <Checkbox
          label="Send welcome email with login instructions"
          checked={values.send_welcome_email}
          onChange={(e) => setValues({ ...values, send_welcome_email: e.target.checked })}
        />
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={saving}>Create User</Button>
      </div>
    </form>
  );
};

// ============================================================================
// ROLES SECTION
// ============================================================================

const RolesSection = () => {
  const [activeTab, setActiveTab] = useState('roles');

  const roles = [
    { id: 1, name: 'CEO', parent: null, users: 1 },
    { id: 2, name: 'VP Sales', parent: 'CEO', users: 2 },
    { id: 3, name: 'Sales Manager', parent: 'VP Sales', users: 5 },
    { id: 4, name: 'Sales Rep', parent: 'Sales Manager', users: 25 },
    { id: 5, name: 'VP Support', parent: 'CEO', users: 1 },
    { id: 6, name: 'Support Manager', parent: 'VP Support', users: 3 },
    { id: 7, name: 'Support Agent', parent: 'Support Manager', users: 15 },
  ];

  const profiles = [
    { id: 1, name: 'System Administrator', users: 3, license: 'Full' },
    { id: 2, name: 'Sales User', users: 30, license: 'Sales Cloud' },
    { id: 3, name: 'Service User', users: 18, license: 'Service Cloud' },
    { id: 4, name: 'Marketing User', users: 5, license: 'Marketing Cloud' },
    { id: 5, name: 'Read Only', users: 10, license: 'Platform' },
  ];

  return (
    <Card>
      <CardHeader>
        <Tabs
          tabs={[
            { key: 'roles', label: 'Roles' },
            { key: 'profiles', label: 'Profiles' },
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
        />
        <Button><Icon name="plus" /> New {activeTab === 'roles' ? 'Role' : 'Profile'}</Button>
      </CardHeader>

      {activeTab === 'roles' ? (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Role Name</th>
                <th>Reports To</th>
                <th>Users</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {roles.map(role => (
                <tr key={role.id}>
                  <td style={{ fontWeight: 500 }}>{role.name}</td>
                  <td>{role.parent || '—'}</td>
                  <td>{role.users}</td>
                  <td>
                    <Button variant="ghost" size="sm"><Icon name="edit" size={14} /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Profile Name</th>
                <th>License Type</th>
                <th>Users</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {profiles.map(profile => (
                <tr key={profile.id}>
                  <td style={{ fontWeight: 500 }}>{profile.name}</td>
                  <td><Badge variant="gray">{profile.license}</Badge></td>
                  <td>{profile.users}</td>
                  <td>
                    <Button variant="ghost" size="sm"><Icon name="edit" size={14} /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
};

// ============================================================================
// PERMISSIONS SECTION
// ============================================================================

const PermissionsSection = () => {
  const [selectedProfile, setSelectedProfile] = useState('sales_user');

  const objects = ['Account', 'Contact', 'Lead', 'Opportunity', 'Case', 'Task', 'Campaign'];
  const permissions = {
    Account: { read: true, create: true, edit: true, delete: false, viewAll: true, modifyAll: false },
    Contact: { read: true, create: true, edit: true, delete: false, viewAll: true, modifyAll: false },
    Lead: { read: true, create: true, edit: true, delete: true, viewAll: false, modifyAll: false },
    Opportunity: { read: true, create: true, edit: true, delete: false, viewAll: false, modifyAll: false },
    Case: { read: true, create: false, edit: false, delete: false, viewAll: false, modifyAll: false },
    Task: { read: true, create: true, edit: true, delete: true, viewAll: false, modifyAll: false },
    Campaign: { read: true, create: false, edit: false, delete: false, viewAll: true, modifyAll: false },
  };

  return (
    <Card>
      <CardHeader title="Object Permissions">
        <Select
          value={selectedProfile}
          onChange={(e) => setSelectedProfile(e.target.value)}
          options={[
            { value: 'system_admin', label: 'System Administrator' },
            { value: 'sales_user', label: 'Sales User' },
            { value: 'service_user', label: 'Service User' },
            { value: 'read_only', label: 'Read Only' },
          ]}
          style={{ width: 200 }}
        />
      </CardHeader>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Object</th>
              <th style={{ textAlign: 'center' }}>Read</th>
              <th style={{ textAlign: 'center' }}>Create</th>
              <th style={{ textAlign: 'center' }}>Edit</th>
              <th style={{ textAlign: 'center' }}>Delete</th>
              <th style={{ textAlign: 'center' }}>View All</th>
              <th style={{ textAlign: 'center' }}>Modify All</th>
            </tr>
          </thead>
          <tbody>
            {objects.map(obj => (
              <tr key={obj}>
                <td style={{ fontWeight: 500 }}>{obj}</td>
                <td style={{ textAlign: 'center' }}>
                  <input type="checkbox" checked={permissions[obj]?.read} readOnly />
                </td>
                <td style={{ textAlign: 'center' }}>
                  <input type="checkbox" checked={permissions[obj]?.create} readOnly />
                </td>
                <td style={{ textAlign: 'center' }}>
                  <input type="checkbox" checked={permissions[obj]?.edit} readOnly />
                </td>
                <td style={{ textAlign: 'center' }}>
                  <input type="checkbox" checked={permissions[obj]?.delete} readOnly />
                </td>
                <td style={{ textAlign: 'center' }}>
                  <input type="checkbox" checked={permissions[obj]?.viewAll} readOnly />
                </td>
                <td style={{ textAlign: 'center' }}>
                  <input type="checkbox" checked={permissions[obj]?.modifyAll} readOnly />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <CardBody style={{ borderTop: '1px solid var(--border-color)' }}>
        <Button>Save Permissions</Button>
      </CardBody>
    </Card>
  );
};

// ============================================================================
// OBJECTS SECTION
// ============================================================================

const ObjectsSection = () => {
  const objects = [
    { name: 'Account', api_name: 'Account', fields: 45, records: 1250, custom: false },
    { name: 'Contact', api_name: 'Contact', fields: 38, records: 3420, custom: false },
    { name: 'Lead', api_name: 'Lead', fields: 32, records: 890, custom: false },
    { name: 'Opportunity', api_name: 'Opportunity', fields: 28, records: 456, custom: false },
    { name: 'Case', api_name: 'Case', fields: 35, records: 1890, custom: false },
    { name: 'Project', api_name: 'Project__c', fields: 22, records: 85, custom: true },
    { name: 'Invoice', api_name: 'Invoice__c', fields: 18, records: 340, custom: true },
  ];

  return (
    <Card>
      <CardHeader title="Objects & Fields">
        <Button><Icon name="plus" /> New Custom Object</Button>
      </CardHeader>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Object Name</th>
              <th>API Name</th>
              <th>Fields</th>
              <th>Records</th>
              <th>Type</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {objects.map(obj => (
              <tr key={obj.api_name}>
                <td style={{ fontWeight: 500 }}>{obj.name}</td>
                <td><code style={{ fontSize: '0.8125rem' }}>{obj.api_name}</code></td>
                <td>{obj.fields}</td>
                <td>{obj.records.toLocaleString()}</td>
                <td>
                  <Badge variant={obj.custom ? 'primary' : 'gray'}>
                    {obj.custom ? 'Custom' : 'Standard'}
                  </Badge>
                </td>
                <td>
                  <Button variant="ghost" size="sm"><Icon name="settings" size={14} /></Button>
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
    password_complexity: true,
    password_expiry_days: 90,
    lockout_attempts: 5,
    session_timeout: 120,
    ip_whitelist_enabled: false,
    two_factor_required: false,
  });

  return (
    <Card>
      <CardHeader title="Security Settings" />
      <CardBody>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Password Policy */}
          <div>
            <h4 style={{ marginBottom: '1rem' }}>Password Policy</h4>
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
            <div style={{ marginTop: '1rem' }}>
              <Checkbox
                label="Require password complexity (uppercase, lowercase, number, special character)"
                checked={settings.password_complexity}
                onChange={(e) => setSettings({ ...settings, password_complexity: e.target.checked })}
              />
            </div>
          </div>

          {/* Login Security */}
          <div>
            <h4 style={{ marginBottom: '1rem' }}>Login Security</h4>
            <div className="grid-2" style={{ gap: '1rem' }}>
              <Input
                label="Lockout after failed attempts"
                type="number"
                value={settings.lockout_attempts}
                onChange={(e) => setSettings({ ...settings, lockout_attempts: e.target.value })}
              />
              <Input
                label="Session Timeout (minutes)"
                type="number"
                value={settings.session_timeout}
                onChange={(e) => setSettings({ ...settings, session_timeout: e.target.value })}
              />
            </div>
            <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <Checkbox
                label="Require two-factor authentication for all users"
                checked={settings.two_factor_required}
                onChange={(e) => setSettings({ ...settings, two_factor_required: e.target.checked })}
              />
              <Checkbox
                label="Enable IP whitelist restrictions"
                checked={settings.ip_whitelist_enabled}
                onChange={(e) => setSettings({ ...settings, ip_whitelist_enabled: e.target.checked })}
              />
            </div>
          </div>

          <Button style={{ alignSelf: 'flex-start' }}>Save Security Settings</Button>
        </div>
      </CardBody>
    </Card>
  );
};

// ============================================================================
// EMAIL SECTION
// ============================================================================

const EmailSection = () => {
  const [settings, setSettings] = useState({
    smtp_host: 'smtp.nexuscrm.com',
    smtp_port: '587',
    smtp_user: 'noreply@nexuscrm.com',
    smtp_tls: true,
    from_name: 'Nexus CRM',
    from_email: 'noreply@nexuscrm.com',
  });

  return (
    <Card>
      <CardHeader title="Email Settings" />
      <CardBody>
        <div className="grid-2" style={{ gap: '1rem', marginBottom: '1.5rem' }}>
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
          <Input
            label="From Name"
            value={settings.from_name}
            onChange={(e) => setSettings({ ...settings, from_name: e.target.value })}
          />
          <Input
            label="From Email"
            value={settings.from_email}
            onChange={(e) => setSettings({ ...settings, from_email: e.target.value })}
          />
        </div>
        <Checkbox
          label="Use TLS encryption"
          checked={settings.smtp_tls}
          onChange={(e) => setSettings({ ...settings, smtp_tls: e.target.checked })}
        />
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem' }}>
          <Button>Save Settings</Button>
          <Button variant="secondary">Test Connection</Button>
        </div>
      </CardBody>
    </Card>
  );
};

// ============================================================================
// STORAGE SECTION
// ============================================================================

const StorageSection = () => {
  const storage = {
    used: 2.4,
    total: 10,
    files: 1250,
    byType: [
      { type: 'Documents', size: 1.2, count: 450 },
      { type: 'Images', size: 0.8, count: 620 },
      { type: 'Attachments', size: 0.3, count: 150 },
      { type: 'Other', size: 0.1, count: 30 },
    ]
  };

  const percentage = (storage.used / storage.total) * 100;

  return (
    <Card>
      <CardHeader title="Storage Usage" />
      <CardBody>
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontWeight: 500 }}>{storage.used} GB used of {storage.total} GB</span>
            <span style={{ color: 'var(--text-muted)' }}>{percentage.toFixed(0)}%</span>
          </div>
          <div className="progress" style={{ height: 12 }}>
            <div 
              className="progress-bar" 
              style={{ 
                width: `${percentage}%`,
                background: percentage > 90 ? 'var(--danger)' : percentage > 70 ? 'var(--warning)' : 'var(--primary)'
              }} 
            />
          </div>
        </div>

        <h4 style={{ marginBottom: '1rem' }}>Storage by Type</h4>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>File Type</th>
                <th>Size</th>
                <th>Files</th>
                <th>% of Total</th>
              </tr>
            </thead>
            <tbody>
              {storage.byType.map(item => (
                <tr key={item.type}>
                  <td style={{ fontWeight: 500 }}>{item.type}</td>
                  <td>{item.size} GB</td>
                  <td>{item.count.toLocaleString()}</td>
                  <td>{((item.size / storage.used) * 100).toFixed(0)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardBody>
    </Card>
  );
};

// ============================================================================
// AUDIT SECTION
// ============================================================================

const AuditSection = () => {
  const auditLogs = [
    { id: 1, action: 'Record Created', user: 'John Smith', object: 'Account', record: 'Acme Corp', time: '2 min ago' },
    { id: 2, action: 'Record Updated', user: 'Sarah Johnson', object: 'Opportunity', record: 'TechStart Deal', time: '15 min ago' },
    { id: 3, action: 'User Login', user: 'Mike Williams', object: 'User', record: 'mike@example.com', time: '1 hour ago' },
    { id: 4, action: 'Record Deleted', user: 'Emily Brown', object: 'Lead', record: 'Test Lead', time: '2 hours ago' },
    { id: 5, action: 'Permission Changed', user: 'Admin User', object: 'Profile', record: 'Sales User', time: '3 hours ago' },
    { id: 6, action: 'Report Exported', user: 'John Smith', object: 'Report', record: 'Pipeline Report', time: '5 hours ago' },
  ];

  return (
    <Card>
      <CardHeader title="Audit Log">
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Select
            options={[
              { value: '', label: 'All Actions' },
              { value: 'create', label: 'Creates' },
              { value: 'update', label: 'Updates' },
              { value: 'delete', label: 'Deletes' },
              { value: 'login', label: 'Logins' },
            ]}
            style={{ width: 150 }}
          />
          <Button variant="secondary"><Icon name="download" /> Export</Button>
        </div>
      </CardHeader>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Action</th>
              <th>User</th>
              <th>Object</th>
              <th>Record</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {auditLogs.map(log => (
              <tr key={log.id}>
                <td>
                  <Badge variant={getActionVariant(log.action)}>{log.action}</Badge>
                </td>
                <td>{log.user}</td>
                <td>{log.object}</td>
                <td>{log.record}</td>
                <td style={{ color: 'var(--text-muted)' }}>{log.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

function getActionVariant(action) {
  if (action.includes('Created')) return 'success';
  if (action.includes('Updated')) return 'info';
  if (action.includes('Deleted')) return 'danger';
  if (action.includes('Login')) return 'primary';
  return 'gray';
}

// ============================================================================
// SYSTEM SECTION
// ============================================================================

const SystemSection = () => {
  const systemInfo = {
    version: '2024.1.0',
    build: '20240130-1234',
    environment: 'Production',
    database: 'PostgreSQL 15.2',
    uptime: '45 days, 12 hours',
    lastBackup: '2024-01-30 02:00 UTC',
    apiVersion: 'v58.0',
    features: ['Multi-Currency', 'Advanced Analytics', 'AI Insights', 'Workflow Automation'],
  };

  return (
    <Card>
      <CardHeader title="System Information" />
      <CardBody>
        <div className="grid-2" style={{ gap: '1.5rem' }}>
          <div>
            <h4 style={{ marginBottom: '1rem' }}>Application</h4>
            <table style={{ width: '100%' }}>
              <tbody>
                <tr>
                  <td style={{ padding: '0.5rem 0', color: 'var(--text-muted)' }}>Version</td>
                  <td style={{ padding: '0.5rem 0', fontWeight: 500 }}>{systemInfo.version}</td>
                </tr>
                <tr>
                  <td style={{ padding: '0.5rem 0', color: 'var(--text-muted)' }}>Build</td>
                  <td style={{ padding: '0.5rem 0', fontWeight: 500 }}>{systemInfo.build}</td>
                </tr>
                <tr>
                  <td style={{ padding: '0.5rem 0', color: 'var(--text-muted)' }}>Environment</td>
                  <td style={{ padding: '0.5rem 0' }}>
                    <Badge variant="success">{systemInfo.environment}</Badge>
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: '0.5rem 0', color: 'var(--text-muted)' }}>API Version</td>
                  <td style={{ padding: '0.5rem 0', fontWeight: 500 }}>{systemInfo.apiVersion}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div>
            <h4 style={{ marginBottom: '1rem' }}>Infrastructure</h4>
            <table style={{ width: '100%' }}>
              <tbody>
                <tr>
                  <td style={{ padding: '0.5rem 0', color: 'var(--text-muted)' }}>Database</td>
                  <td style={{ padding: '0.5rem 0', fontWeight: 500 }}>{systemInfo.database}</td>
                </tr>
                <tr>
                  <td style={{ padding: '0.5rem 0', color: 'var(--text-muted)' }}>Uptime</td>
                  <td style={{ padding: '0.5rem 0', fontWeight: 500 }}>{systemInfo.uptime}</td>
                </tr>
                <tr>
                  <td style={{ padding: '0.5rem 0', color: 'var(--text-muted)' }}>Last Backup</td>
                  <td style={{ padding: '0.5rem 0', fontWeight: 500 }}>{systemInfo.lastBackup}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ marginTop: '1.5rem' }}>
          <h4 style={{ marginBottom: '1rem' }}>Enabled Features</h4>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {systemInfo.features.map(feature => (
              <Badge key={feature} variant="primary">{feature}</Badge>
            ))}
          </div>
        </div>

        <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.5rem' }}>
          <Button variant="secondary"><Icon name="refresh" /> Clear Cache</Button>
          <Button variant="secondary"><Icon name="database" /> Run Maintenance</Button>
        </div>
      </CardBody>
    </Card>
  );
};

export default AdminConsole;
