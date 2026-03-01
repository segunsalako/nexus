// ============================================================================
// NEXUS CRM/ERP - SIDEBAR NAVIGATION
// Main navigation component with all modules
// ============================================================================

import React, { useState } from 'react';
import { Icon } from './ui';

// ============================================================================
// NAVIGATION CONFIG
// ============================================================================

const navConfig = [
  {
    group: 'Home',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: 'home' },
    ]
  },
  {
    group: 'Sales',
    items: [
      { id: 'leads', label: 'Leads', icon: 'target' },
      { id: 'accounts', label: 'Accounts', icon: 'building' },
      { id: 'contacts', label: 'Contacts', icon: 'users' },
      { id: 'opportunities', label: 'Opportunities', icon: 'briefcase' },
      { id: 'quotes', label: 'Quotes', icon: 'fileText' },
      { id: 'forecasting', label: 'Forecasting', icon: 'trendingUp' },
      { id: 'territories', label: 'Territories', icon: 'globe' },
    ]
  },
  {
    group: 'Service',
    items: [
      { id: 'cases', label: 'Cases', icon: 'headphones' },
      { id: 'knowledge', label: 'Knowledge Base', icon: 'book' },
      { id: 'fieldservice', label: 'Field Service', icon: 'tool' },
      { id: 'entitlements', label: 'Entitlements', icon: 'shield' },
    ]
  },
  {
    group: 'Marketing',
    items: [
      { id: 'campaigns', label: 'Campaigns', icon: 'zap' },
      { id: 'automation', label: 'Automation', icon: 'workflow' },
      { id: 'cdp', label: 'Customer Data', icon: 'database' },
      { id: 'emails', label: 'Email Studio', icon: 'mail' },
    ]
  },
  {
    group: 'Commerce',
    items: [
      { id: 'products', label: 'Products', icon: 'package' },
      { id: 'pricebooks', label: 'Price Books', icon: 'dollarSign' },
      { id: 'orders', label: 'Orders', icon: 'shoppingCart' },
      { id: 'invoices', label: 'Invoices', icon: 'creditCard' },
      { id: 'subscriptions', label: 'Subscriptions', icon: 'repeat' },
    ]
  },
  {
    group: 'Operations',
    items: [
      { id: 'inventory', label: 'Inventory', icon: 'package' },
      { id: 'manufacturing', label: 'Manufacturing', icon: 'factory' },
      { id: 'accounting', label: 'Accounting', icon: 'wallet' },
      { id: 'hr', label: 'HR & Payroll', icon: 'userCheck' },
    ]
  },
  {
    group: 'Analytics',
    items: [
      { id: 'reports', label: 'Reports', icon: 'barChart' },
      { id: 'dashboards', label: 'Dashboards', icon: 'pieChart' },
      { id: 'ai', label: 'AI Insights', icon: 'brain' },
      { id: 'revops', label: 'Revenue Ops', icon: 'activity' },
    ]
  },
  {
    group: 'Platform',
    items: [
      { id: 'workflows', label: 'Workflows', icon: 'workflow' },
      { id: 'approvals', label: 'Approvals', icon: 'checkCircle' },
      { id: 'integrations', label: 'Integrations', icon: 'link' },
      { id: 'settings', label: 'Settings', icon: 'settings' },
    ]
  },
];

// ============================================================================
// SIDEBAR COMPONENT
// ============================================================================

export const Sidebar = ({ currentView, setCurrentView, collapsed, onToggleCollapse }) => {
  const [expandedGroups, setExpandedGroups] = useState(new Set(navConfig.map(g => g.group)));

  const toggleGroup = (group) => {
    setExpandedGroups(prev => {
      const next = new Set(prev);
      if (next.has(group)) next.delete(group);
      else next.add(group);
      return next;
    });
  };

  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Header */}
      <div className="sidebar-header">
        <div className="sidebar-logo">N</div>
        {!collapsed && <span className="sidebar-brand">Nexus CRM</span>}
        <button 
          className="icon-btn" 
          onClick={onToggleCollapse}
          style={{ marginLeft: 'auto', color: 'rgba(255,255,255,0.7)' }}
        >
          <Icon name={collapsed ? 'chevronRight' : 'chevronLeft'} size={16} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {navConfig.map((group, gi) => (
          <div key={gi} className="nav-group">
            {!collapsed && (
              <div 
                className="nav-group-title"
                onClick={() => toggleGroup(group.group)}
                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
              >
                {group.group}
                <Icon 
                  name={expandedGroups.has(group.group) ? 'chevronDown' : 'chevronRight'} 
                  size={12} 
                />
              </div>
            )}
            
            {(collapsed || expandedGroups.has(group.group)) && (
              <div className="nav-items">
                {group.items.map((item, ii) => (
                  <div
                    key={ii}
                    className={`nav-item ${currentView === item.id ? 'active' : ''}`}
                    onClick={() => setCurrentView(item.id)}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon name={item.icon} size={18} />
                    {!collapsed && <span className="nav-text">{item.label}</span>}
                    {item.badge && !collapsed && (
                      <span className="nav-badge">{item.badge}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>

      {/* Footer */}
      {!collapsed && (
        <div style={{ padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>
            Nexus CRM Enterprise
          </div>
          <div style={{ fontSize: '0.6875rem', color: 'rgba(255,255,255,0.3)' }}>
            Version 1.0.0
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// TOPBAR COMPONENT
// ============================================================================

export const Topbar = ({ user, onSearch, onNotifications, onSettings, onLogout }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    onSearch?.(searchQuery);
  };

  return (
    <div className="topbar">
      {/* Global Search */}
      <form onSubmit={handleSearch} className="search-box">
        <Icon name="search" size={16} />
        <input
          type="text"
          placeholder="Search across all modules... (⌘K)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <kbd style={{ 
          fontSize: '0.6875rem', 
          background: 'var(--bg-tertiary)', 
          padding: '0.125rem 0.375rem',
          borderRadius: 'var(--radius-sm)',
          color: 'var(--text-muted)'
        }}>
          ⌘K
        </kbd>
      </form>

      {/* Actions */}
      <div className="topbar-actions">
        {/* Quick Create */}
        <button className="icon-btn" title="Quick Create">
          <Icon name="plus" />
        </button>

        {/* Notifications */}
        <div style={{ position: 'relative' }}>
          <button 
            className="icon-btn" 
            title="Notifications"
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <Icon name="bell" />
            <span style={{
              position: 'absolute',
              top: 6,
              right: 6,
              width: 8,
              height: 8,
              background: 'var(--danger)',
              borderRadius: '50%',
            }} />
          </button>

          {showNotifications && (
            <NotificationPanel onClose={() => setShowNotifications(false)} />
          )}
        </div>

        {/* Settings */}
        <button className="icon-btn" title="Settings" onClick={onSettings}>
          <Icon name="settings" />
        </button>

        {/* User Menu */}
        <div style={{ position: 'relative' }}>
          <div 
            className="avatar" 
            style={{ 
              background: getAvatarColor(user?.name || 'User'),
              cursor: 'pointer'
            }}
            onClick={() => setShowUserMenu(!showUserMenu)}
          >
            {getInitials(user?.name || 'User')}
          </div>

          {showUserMenu && (
            <UserMenu 
              user={user} 
              onLogout={onLogout}
              onClose={() => setShowUserMenu(false)} 
            />
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// NOTIFICATION PANEL
// ============================================================================

const NotificationPanel = ({ onClose }) => {
  const notifications = [
    { id: 1, title: 'New lead assigned', message: 'John Smith from Acme Corp', time: '5m ago', unread: true },
    { id: 2, title: 'Deal won!', message: 'Tech Solutions - $50,000', time: '1h ago', unread: true },
    { id: 3, title: 'Task due soon', message: 'Follow up with client', time: '2h ago', unread: false },
    { id: 4, title: 'Meeting reminder', message: 'Product demo at 3 PM', time: '3h ago', unread: false },
  ];

  return (
    <div className="dropdown-menu" style={{ width: 320, right: 0, maxHeight: 400, overflow: 'auto' }}>
      <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontWeight: 600 }}>Notifications</span>
        <button style={{ fontSize: '0.75rem', color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer' }}>
          Mark all read
        </button>
      </div>
      
      {notifications.map(n => (
        <div 
          key={n.id} 
          className="dropdown-item"
          style={{ 
            padding: '0.75rem 1rem',
            background: n.unread ? 'var(--primary-light)' : undefined,
            display: 'flex',
            gap: '0.75rem',
            alignItems: 'flex-start'
          }}
        >
          {n.unread && (
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)', marginTop: 6, flexShrink: 0 }} />
          )}
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{n.title}</div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{n.message}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{n.time}</div>
          </div>
        </div>
      ))}
      
      <div style={{ padding: '0.75rem', borderTop: '1px solid var(--border-color)', textAlign: 'center' }}>
        <a href="#" style={{ fontSize: '0.875rem' }}>View all notifications</a>
      </div>
    </div>
  );
};

// ============================================================================
// USER MENU
// ============================================================================

const UserMenu = ({ user, onLogout, onClose }) => {
  return (
    <div className="dropdown-menu" style={{ width: 240, right: 0 }}>
      <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{ fontWeight: 600 }}>{user?.name || 'Demo User'}</div>
        <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{user?.email || 'demo@nexuscrm.com'}</div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{user?.role || 'Administrator'}</div>
      </div>
      
      <div style={{ padding: '0.5rem' }}>
        <div className="dropdown-item">
          <Icon name="user" size={16} /> My Profile
        </div>
        <div className="dropdown-item">
          <Icon name="settings" size={16} /> Preferences
        </div>
        <div className="dropdown-item">
          <Icon name="helpCircle" size={16} /> Help & Support
        </div>
      </div>
      
      <div style={{ padding: '0.5rem', borderTop: '1px solid var(--border-color)' }}>
        <div className="dropdown-item" onClick={onLogout} style={{ color: 'var(--danger)' }}>
          <Icon name="logOut" size={16} /> Sign Out
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// APP LAUNCHER (Waffle Menu)
// ============================================================================

export const AppLauncher = ({ isOpen, onClose }) => {
  const apps = [
    { id: 'sales', name: 'Sales', icon: 'briefcase', color: '#6366f1' },
    { id: 'service', name: 'Service', icon: 'headphones', color: '#10b981' },
    { id: 'marketing', name: 'Marketing', icon: 'zap', color: '#f59e0b' },
    { id: 'commerce', name: 'Commerce', icon: 'shoppingCart', color: '#ec4899' },
    { id: 'analytics', name: 'Analytics', icon: 'barChart', color: '#3b82f6' },
    { id: 'platform', name: 'Platform', icon: 'settings', color: '#6b7280' },
    { id: 'accounting', name: 'Finance', icon: 'wallet', color: '#8b5cf6' },
    { id: 'hr', name: 'HR', icon: 'users', color: '#14b8a6' },
    { id: 'inventory', name: 'Inventory', icon: 'package', color: '#f97316' },
  ];

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal" 
        style={{ maxWidth: 400, padding: '1.5rem' }}
        onClick={e => e.stopPropagation()}
      >
        <h3 style={{ marginBottom: '1rem' }}>App Launcher</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
          {apps.map(app => (
            <div 
              key={app.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '1rem',
                borderRadius: 'var(--radius-lg)',
                cursor: 'pointer',
                transition: 'background 0.15s'
              }}
              className="app-tile"
            >
              <div style={{
                width: 48,
                height: 48,
                borderRadius: 'var(--radius-lg)',
                background: app.color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '0.5rem',
                color: 'white'
              }}>
                <Icon name={app.icon} size={24} />
              </div>
              <span style={{ fontSize: '0.8125rem', color: 'var(--text-primary)' }}>{app.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// HELPERS
// ============================================================================

function getAvatarColor(name) {
  const colors = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'];
  const index = name?.charCodeAt(0) % colors.length || 0;
  return colors[index];
}

function getInitials(name) {
  return name?.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase() || '?';
}

export default { Sidebar, Topbar, AppLauncher };
