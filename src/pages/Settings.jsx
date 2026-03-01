// ============================================================================
// NEXUS CRM/ERP - SETTINGS PAGE
// User preferences and admin settings
// ============================================================================

import React, { useState } from 'react';
import { useAuth, useTheme, useToast } from '../hooks';
import { 
  Icon, Button, Card, CardHeader, CardBody, Badge, 
  Input, Select, Tabs, Avatar
} from '../components/ui';

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();

  const tabs = [
    { key: 'profile', label: 'Profile', icon: 'user' },
    { key: 'preferences', label: 'Preferences', icon: 'settings' },
    { key: 'notifications', label: 'Notifications', icon: 'bell' },
    { key: 'security', label: 'Security', icon: 'shield' },
    { key: 'integrations', label: 'Integrations', icon: 'link' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1><Icon name="settings" /> Settings</h1>
          <p>Manage your account and preferences</p>
        </div>
      </div>

      <div className="grid-2" style={{ gap: '1.5rem', gridTemplateColumns: '250px 1fr' }}>
        {/* Sidebar Navigation */}
        <Card>
          <CardBody style={{ padding: '0.5rem' }}>
            {tabs.map((tab) => (
              <div
                key={tab.key}
                className={`nav-item ${activeTab === tab.key ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem 1rem',
                  margin: '0.25rem',
                  borderRadius: 'var(--radius-lg)',
                  cursor: 'pointer',
                  background: activeTab === tab.key ? 'var(--primary-light)' : 'transparent',
                  color: activeTab === tab.key ? 'var(--primary)' : 'var(--text-primary)',
                }}
              >
                <Icon name={tab.icon} size={18} />
                <span style={{ fontWeight: 500 }}>{tab.label}</span>
              </div>
            ))}
          </CardBody>
        </Card>

        {/* Content */}
        <div>
          {activeTab === 'profile' && <ProfileSettings user={user} toast={toast} />}
          {activeTab === 'preferences' && <PreferencesSettings theme={theme} toggleTheme={toggleTheme} toast={toast} />}
          {activeTab === 'notifications' && <NotificationSettings toast={toast} />}
          {activeTab === 'security' && <SecuritySettings toast={toast} />}
          {activeTab === 'integrations' && <IntegrationsSettings toast={toast} />}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PROFILE SETTINGS
// ============================================================================

const ProfileSettings = ({ user, toast }) => {
  const [values, setValues] = useState({
    first_name: user?.first_name || 'Demo',
    last_name: user?.last_name || 'User',
    email: user?.email || 'demo@nexuscrm.com',
    phone: user?.phone || '',
    title: user?.title || 'Sales Representative',
    department: user?.department || 'Sales',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    // Would call API to save
    await new Promise(resolve => setTimeout(resolve, 500));
    toast.success('Profile updated');
    setSaving(false);
  };

  return (
    <Card>
      <CardHeader title="Profile Information" />
      <CardBody>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
          <Avatar name={`${values.first_name} ${values.last_name}`} size="xl" />
          <div>
            <Button variant="secondary" size="sm">Change Photo</Button>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              JPG, PNG or GIF. Max 2MB.
            </p>
          </div>
        </div>

        <div className="grid-2" style={{ gap: '1rem' }}>
          <Input
            label="First Name"
            value={values.first_name}
            onChange={(e) => setValues({ ...values, first_name: e.target.value })}
          />
          <Input
            label="Last Name"
            value={values.last_name}
            onChange={(e) => setValues({ ...values, last_name: e.target.value })}
          />
          <Input
            label="Email"
            type="email"
            value={values.email}
            onChange={(e) => setValues({ ...values, email: e.target.value })}
          />
          <Input
            label="Phone"
            type="tel"
            value={values.phone}
            onChange={(e) => setValues({ ...values, phone: e.target.value })}
          />
          <Input
            label="Title"
            value={values.title}
            onChange={(e) => setValues({ ...values, title: e.target.value })}
          />
          <Input
            label="Department"
            value={values.department}
            onChange={(e) => setValues({ ...values, department: e.target.value })}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
          <Button loading={saving} onClick={handleSave}>Save Changes</Button>
        </div>
      </CardBody>
    </Card>
  );
};

// ============================================================================
// PREFERENCES SETTINGS
// ============================================================================

const PreferencesSettings = ({ theme, toggleTheme, toast }) => {
  const [values, setValues] = useState({
    timezone: 'America/New_York',
    locale: 'en-US',
    date_format: 'MM/DD/YYYY',
    currency: 'USD',
  });

  return (
    <Card>
      <CardHeader title="Preferences" />
      <CardBody>
        {/* Theme Toggle */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          padding: '1rem',
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-lg)',
          marginBottom: '1.5rem'
        }}>
          <div>
            <div style={{ fontWeight: 600 }}>Dark Mode</div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              Use dark theme for the interface
            </div>
          </div>
          <Button variant={theme === 'dark' ? 'primary' : 'secondary'} onClick={toggleTheme}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </Button>
        </div>

        <div className="grid-2" style={{ gap: '1rem' }}>
          <Select
            label="Timezone"
            value={values.timezone}
            onChange={(e) => setValues({ ...values, timezone: e.target.value })}
            options={[
              { value: 'America/New_York', label: 'Eastern Time (ET)' },
              { value: 'America/Chicago', label: 'Central Time (CT)' },
              { value: 'America/Denver', label: 'Mountain Time (MT)' },
              { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
              { value: 'Europe/London', label: 'London (GMT)' },
              { value: 'Europe/Paris', label: 'Paris (CET)' },
            ]}
          />
          <Select
            label="Language"
            value={values.locale}
            onChange={(e) => setValues({ ...values, locale: e.target.value })}
            options={[
              { value: 'en-US', label: 'English (US)' },
              { value: 'en-GB', label: 'English (UK)' },
              { value: 'es', label: 'Español' },
              { value: 'fr', label: 'Français' },
              { value: 'de', label: 'Deutsch' },
            ]}
          />
          <Select
            label="Date Format"
            value={values.date_format}
            onChange={(e) => setValues({ ...values, date_format: e.target.value })}
            options={['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD']}
          />
          <Select
            label="Currency"
            value={values.currency}
            onChange={(e) => setValues({ ...values, currency: e.target.value })}
            options={['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY']}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
          <Button onClick={() => toast.success('Preferences saved')}>Save Preferences</Button>
        </div>
      </CardBody>
    </Card>
  );
};

// ============================================================================
// NOTIFICATION SETTINGS
// ============================================================================

const NotificationSettings = ({ toast }) => {
  const [settings, setSettings] = useState({
    email_opportunities: true,
    email_cases: true,
    email_tasks: true,
    email_mentions: true,
    push_opportunities: true,
    push_cases: false,
    push_tasks: true,
    push_mentions: true,
  });

  const NotificationToggle = ({ label, description, emailKey, pushKey }) => (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center',
      padding: '1rem 0',
      borderBottom: '1px solid var(--border-color)'
    }}>
      <div>
        <div style={{ fontWeight: 500 }}>{label}</div>
        <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{description}</div>
      </div>
      <div style={{ display: 'flex', gap: '1rem' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={settings[emailKey]}
            onChange={(e) => setSettings({ ...settings, [emailKey]: e.target.checked })}
          />
          <span style={{ fontSize: '0.8125rem' }}>Email</span>
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={settings[pushKey]}
            onChange={(e) => setSettings({ ...settings, [pushKey]: e.target.checked })}
          />
          <span style={{ fontSize: '0.8125rem' }}>Push</span>
        </label>
      </div>
    </div>
  );

  return (
    <Card>
      <CardHeader title="Notification Preferences" />
      <CardBody>
        <NotificationToggle
          label="Opportunity Updates"
          description="When opportunities are created, updated, or closed"
          emailKey="email_opportunities"
          pushKey="push_opportunities"
        />
        <NotificationToggle
          label="Case Updates"
          description="When cases are assigned to you or updated"
          emailKey="email_cases"
          pushKey="push_cases"
        />
        <NotificationToggle
          label="Task Reminders"
          description="Reminders for upcoming and overdue tasks"
          emailKey="email_tasks"
          pushKey="push_tasks"
        />
        <NotificationToggle
          label="Mentions"
          description="When someone mentions you in a comment"
          emailKey="email_mentions"
          pushKey="push_mentions"
        />

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
          <Button onClick={() => toast.success('Notification settings saved')}>Save Settings</Button>
        </div>
      </CardBody>
    </Card>
  );
};

// ============================================================================
// SECURITY SETTINGS
// ============================================================================

const SecuritySettings = ({ toast }) => {
  const [showChangePassword, setShowChangePassword] = useState(false);

  return (
    <Card>
      <CardHeader title="Security" />
      <CardBody>
        {/* Change Password */}
        <div style={{ marginBottom: '2rem' }}>
          <h4 style={{ marginBottom: '1rem' }}>Password</h4>
          {showChangePassword ? (
            <div className="grid-2" style={{ gap: '1rem' }}>
              <Input label="Current Password" type="password" />
              <div />
              <Input label="New Password" type="password" />
              <Input label="Confirm New Password" type="password" />
              <div style={{ gridColumn: 'span 2', display: 'flex', gap: '0.5rem' }}>
                <Button onClick={() => { setShowChangePassword(false); toast.success('Password changed'); }}>
                  Update Password
                </Button>
                <Button variant="secondary" onClick={() => setShowChangePassword(false)}>Cancel</Button>
              </div>
            </div>
          ) : (
            <Button variant="secondary" onClick={() => setShowChangePassword(true)}>
              Change Password
            </Button>
          )}
        </div>

        {/* Two-Factor Authentication */}
        <div style={{ marginBottom: '2rem' }}>
          <h4 style={{ marginBottom: '1rem' }}>Two-Factor Authentication</h4>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            padding: '1rem',
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-lg)'
          }}>
            <div>
              <div style={{ fontWeight: 500 }}>2FA is disabled</div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                Add an extra layer of security to your account
              </div>
            </div>
            <Button variant="secondary">Enable 2FA</Button>
          </div>
        </div>

        {/* Active Sessions */}
        <div>
          <h4 style={{ marginBottom: '1rem' }}>Active Sessions</h4>
          <div style={{ 
            padding: '1rem',
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-lg)',
            marginBottom: '0.5rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 500 }}>Current Session</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Chrome on macOS · Toronto, Canada
                </div>
              </div>
              <Badge variant="success">Active</Badge>
            </div>
          </div>
        </div>
      </CardBody>
    </Card>
  );
};

// ============================================================================
// INTEGRATIONS SETTINGS
// ============================================================================

const IntegrationsSettings = ({ toast }) => {
  const integrations = [
    { name: 'Slack', icon: '💬', connected: true, description: 'Get notifications in Slack' },
    { name: 'Google Calendar', icon: '📅', connected: true, description: 'Sync events with Google Calendar' },
    { name: 'Outlook', icon: '📧', connected: false, description: 'Connect your Outlook email' },
    { name: 'Zoom', icon: '🎥', connected: false, description: 'Schedule Zoom meetings' },
    { name: 'Salesforce', icon: '☁️', connected: false, description: 'Import data from Salesforce' },
  ];

  return (
    <Card>
      <CardHeader title="Connected Apps" />
      <CardBody>
        {integrations.map((integration, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '1rem 0',
              borderBottom: i < integrations.length - 1 ? '1px solid var(--border-color)' : 'none'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontSize: '1.5rem' }}>{integration.icon}</span>
              <div>
                <div style={{ fontWeight: 500 }}>{integration.name}</div>
                <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  {integration.description}
                </div>
              </div>
            </div>
            <Button
              variant={integration.connected ? 'secondary' : 'primary'}
              size="sm"
              onClick={() => toast.info(integration.connected ? 'Disconnected' : 'Connected')}
            >
              {integration.connected ? 'Disconnect' : 'Connect'}
            </Button>
          </div>
        ))}
      </CardBody>
    </Card>
  );
};

export default SettingsPage;
