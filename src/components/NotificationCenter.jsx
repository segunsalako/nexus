// ============================================================================
// NEXUS CRM/ERP - NOTIFICATION CENTER
// Real-time notifications panel and management
// ============================================================================

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useToast } from '../hooks';
import { notificationsService } from '../services/api';
import { 
  Icon, Button, Badge, Avatar, Tabs, Spinner
} from './ui';

// ============================================================================
// NOTIFICATION DROPDOWN
// ============================================================================

export const NotificationDropdown = ({ isOpen, onClose, anchorRef }) => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('all');

  const { data, loading, refetch } = useQuery(
    () => notificationsService.list({ limit: 20 }),
    []
  );
  const notifications = data?.data || [];

  const unreadCount = notifications.filter(n => !n.is_read).length;

  // Mark notification as read
  const markAsRead = useMutation(
    (id) => notificationsService.markRead(id),
    { onSuccess: refetch }
  );

  // Mark all as read
  const markAllRead = useMutation(
    () => notificationsService.markAllRead(),
    { 
      onSuccess: () => {
        toast.success('All notifications marked as read');
        refetch();
      }
    }
  );

  // Filter notifications
  const filteredNotifications = notifications.filter(n => {
    if (activeTab === 'all') return true;
    if (activeTab === 'unread') return !n.is_read;
    if (activeTab === 'mentions') return n.type === 'mention';
    return true;
  });

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'absolute',
        top: '100%',
        right: 0,
        width: 400,
        maxHeight: 500,
        background: 'var(--bg-primary)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-xl)',
        zIndex: 100,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <div style={{
        padding: '1rem',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontWeight: 600 }}>Notifications</span>
          {unreadCount > 0 && (
            <Badge variant="danger">{unreadCount}</Badge>
          )}
        </div>
        {unreadCount > 0 && (
          <Button variant="ghost" size="sm" onClick={() => markAllRead.mutate()}>
            Mark all read
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div style={{ 
        display: 'flex', 
        borderBottom: '1px solid var(--border-color)',
        padding: '0 1rem',
      }}>
        {[
          { key: 'all', label: 'All' },
          { key: 'unread', label: 'Unread' },
          { key: 'mentions', label: 'Mentions' },
        ].map(tab => (
          <div
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '0.75rem 1rem',
              cursor: 'pointer',
              borderBottom: `2px solid ${activeTab === tab.key ? 'var(--primary)' : 'transparent'}`,
              color: activeTab === tab.key ? 'var(--primary)' : 'var(--text-secondary)',
              fontSize: '0.875rem',
              fontWeight: activeTab === tab.key ? 500 : 400,
            }}
          >
            {tab.label}
          </div>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'auto' }}>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}>
            <Spinner />
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div style={{ 
            padding: '3rem', 
            textAlign: 'center', 
            color: 'var(--text-muted)' 
          }}>
            <Icon name="bell" size={32} style={{ opacity: 0.3, marginBottom: '0.5rem' }} />
            <p>No notifications</p>
          </div>
        ) : (
          filteredNotifications.map(notification => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onRead={() => markAsRead.mutate(notification.id)}
            />
          ))
        )}
      </div>

      {/* Footer */}
      <div style={{
        padding: '0.75rem',
        borderTop: '1px solid var(--border-color)',
        textAlign: 'center',
      }}>
        <Button variant="ghost" size="sm" style={{ width: '100%' }}>
          View all notifications
        </Button>
      </div>
    </div>
  );
};

// ============================================================================
// NOTIFICATION ITEM
// ============================================================================

const NotificationItem = ({ notification, onRead }) => {
  const { icon, color } = getNotificationStyle(notification.type);

  return (
    <div
      onClick={() => !notification.is_read && onRead()}
      style={{
        display: 'flex',
        gap: '0.75rem',
        padding: '1rem',
        borderBottom: '1px solid var(--border-color)',
        background: notification.is_read ? 'transparent' : 'var(--primary-light)',
        cursor: 'pointer',
        transition: 'background 0.15s',
      }}
      onMouseOver={(e) => e.currentTarget.style.background = 'var(--bg-secondary)'}
      onMouseOut={(e) => e.currentTarget.style.background = notification.is_read ? 'transparent' : 'var(--primary-light)'}
    >
      {/* Icon/Avatar */}
      <div style={{
        width: 40,
        height: 40,
        borderRadius: '50%',
        background: `${color}20`,
        color: color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}>
        <Icon name={icon} size={18} />
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ 
          fontSize: '0.875rem',
          fontWeight: notification.is_read ? 400 : 500,
          marginBottom: '0.25rem',
        }}>
          {notification.title}
        </div>
        <div style={{ 
          fontSize: '0.8125rem', 
          color: 'var(--text-muted)',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}>
          {notification.message}
        </div>
        <div style={{ 
          fontSize: '0.75rem', 
          color: 'var(--text-muted)',
          marginTop: '0.25rem',
        }}>
          {formatTimeAgo(notification.created_at)}
        </div>
      </div>

      {/* Unread indicator */}
      {!notification.is_read && (
        <div style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: 'var(--primary)',
          flexShrink: 0,
          alignSelf: 'center',
        }} />
      )}
    </div>
  );
};

// ============================================================================
// NOTIFICATION BELL (for topbar)
// ============================================================================

export const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);

  // Mock unread count
  const { data } = useQuery(
    () => notificationsService.getUnreadCount(),
    []
  );
  const unreadCount = data?.count || 3;

  return (
    <div style={{ position: 'relative' }}>
      <Button 
        variant="ghost" 
        onClick={() => setIsOpen(!isOpen)}
        style={{ position: 'relative' }}
      >
        <Icon name="bell" />
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute',
            top: 4,
            right: 4,
            width: 18,
            height: 18,
            borderRadius: '50%',
            background: 'var(--danger)',
            color: 'white',
            fontSize: '0.6875rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </Button>

      <NotificationDropdown isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </div>
  );
};

// ============================================================================
// NOTIFICATIONS PAGE (full page view)
// ============================================================================

export const NotificationsPage = () => {
  const toast = useToast();
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);

  const { data, loading, refetch } = useQuery(
    () => notificationsService.list({ limit: 50, page }),
    [page]
  );
  const notifications = data?.data || [];

  // Mock notifications for demo
  const mockNotifications = [
    { id: 1, type: 'opportunity', title: 'Opportunity Update', message: 'Acme Corp deal moved to Negotiation stage', is_read: false, created_at: new Date(Date.now() - 300000).toISOString() },
    { id: 2, type: 'task', title: 'Task Due', message: 'Follow up call with TechStart is due today', is_read: false, created_at: new Date(Date.now() - 900000).toISOString() },
    { id: 3, type: 'mention', title: 'Mentioned in comment', message: '@you Check this account out', is_read: false, created_at: new Date(Date.now() - 1800000).toISOString() },
    { id: 4, type: 'case', title: 'Case Escalated', message: 'Case #1234 has been escalated to Tier 2', is_read: true, created_at: new Date(Date.now() - 3600000).toISOString() },
    { id: 5, type: 'lead', title: 'New Lead Assigned', message: 'New lead from web form: David Lee', is_read: true, created_at: new Date(Date.now() - 7200000).toISOString() },
    { id: 6, type: 'approval', title: 'Approval Request', message: 'Quote #Q-2024-001 requires your approval', is_read: true, created_at: new Date(Date.now() - 86400000).toISOString() },
  ];

  const displayNotifications = notifications.length > 0 ? notifications : mockNotifications;

  const filteredNotifications = displayNotifications.filter(n => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !n.is_read;
    return n.type === filter;
  });

  const markAsRead = useMutation(
    (id) => notificationsService.markRead(id),
    { onSuccess: refetch }
  );

  const markAllRead = useMutation(
    () => notificationsService.markAllRead(),
    { 
      onSuccess: () => {
        toast.success('All notifications marked as read');
        refetch();
      }
    }
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1><Icon name="bell" /> Notifications</h1>
          <p>Stay updated on important activities</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button variant="secondary" onClick={() => markAllRead.mutate()}>
            Mark all as read
          </Button>
          <Button variant="secondary">
            <Icon name="settings" /> Settings
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ 
        display: 'flex', 
        gap: '0.5rem', 
        marginBottom: '1.5rem',
        flexWrap: 'wrap',
      }}>
        {[
          { key: 'all', label: 'All', icon: 'bell' },
          { key: 'unread', label: 'Unread', icon: 'circle' },
          { key: 'opportunity', label: 'Opportunities', icon: 'briefcase' },
          { key: 'task', label: 'Tasks', icon: 'check' },
          { key: 'mention', label: 'Mentions', icon: 'atSign' },
          { key: 'case', label: 'Cases', icon: 'headphones' },
          { key: 'approval', label: 'Approvals', icon: 'checkCircle' },
        ].map(f => (
          <Button
            key={f.key}
            variant={filter === f.key ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setFilter(f.key)}
          >
            <Icon name={f.icon} size={14} /> {f.label}
          </Button>
        ))}
      </div>

      {/* Notification List */}
      <div style={{ 
        background: 'var(--bg-primary)', 
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
      }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <Spinner />
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Icon name="bell" size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p>No notifications</p>
          </div>
        ) : (
          filteredNotifications.map(notification => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onRead={() => markAsRead.mutate(notification.id)}
            />
          ))
        )}
      </div>
    </div>
  );
};

// ============================================================================
// HELPERS
// ============================================================================

function getNotificationStyle(type) {
  const styles = {
    opportunity: { icon: 'briefcase', color: '#6366f1' },
    task: { icon: 'check', color: '#10b981' },
    mention: { icon: 'atSign', color: '#f59e0b' },
    case: { icon: 'headphones', color: '#ef4444' },
    lead: { icon: 'target', color: '#8b5cf6' },
    approval: { icon: 'checkCircle', color: '#3b82f6' },
    account: { icon: 'building', color: '#14b8a6' },
    contact: { icon: 'users', color: '#ec4899' },
    system: { icon: 'settings', color: '#6b7280' },
  };
  return styles[type] || styles.system;
}

function formatTimeAgo(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now - date;

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

export default NotificationsPage;
