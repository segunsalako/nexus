// ============================================================================
// NEXUS CRM/ERP ENTERPRISE - MAIN APPLICATION ENTRY
// Complete application with routing, state management, and layout
// ============================================================================

import React, { useState, useEffect, Suspense, lazy } from 'react';
import { AuthProvider, ThemeProvider, ToastProvider, useAuth, useToast, useTheme } from './hooks';
import { Icon, Button, Avatar, Dropdown, DropdownItem, Spinner, ToastContainer } from './components/ui';
import { searchService } from './services/api';
import './styles/main.css';

// ============================================================================
// LAZY LOADED PAGES
// ============================================================================

const Dashboard = lazy(() => import('./pages/Dashboard'));
const AccountsPage = lazy(() => import('./pages/Accounts'));
const ContactsPage = lazy(() => import('./pages/Contacts'));
const LeadsPage = lazy(() => import('./pages/Leads'));
const OpportunitiesPage = lazy(() => import('./pages/Opportunities'));
const CasesPage = lazy(() => import('./pages/Cases'));
const TasksPage = lazy(() => import('./pages/Tasks'));
const ReportsPage = lazy(() => import('./pages/Reports'));
const DashboardsPage = lazy(() => import('./pages/Dashboards'));
const SettingsPage = lazy(() => import('./pages/Settings'));

// ============================================================================
// NAVIGATION CONFIG
// ============================================================================

const navGroups = [
  {
    title: 'Home',
    items: [
      { key: 'dashboard', label: 'Dashboard', icon: 'home' },
    ]
  },
  {
    title: 'Sales',
    items: [
      { key: 'leads', label: 'Leads', icon: 'target' },
      { key: 'accounts', label: 'Accounts', icon: 'building' },
      { key: 'contacts', label: 'Contacts', icon: 'users' },
      { key: 'opportunities', label: 'Opportunities', icon: 'briefcase' },
    ]
  },
  {
    title: 'Service',
    items: [
      { key: 'cases', label: 'Cases', icon: 'headphones' },
      { key: 'tasks', label: 'Tasks', icon: 'check' },
    ]
  },
  {
    title: 'Analytics',
    items: [
      { key: 'reports', label: 'Reports', icon: 'barChart' },
      { key: 'dashboards', label: 'Dashboards', icon: 'pieChart' },
    ]
  },
  {
    title: 'Platform',
    items: [
      { key: 'settings', label: 'Settings', icon: 'settings' },
    ]
  }
];

// ============================================================================
// SIDEBAR COMPONENT
// ============================================================================

const Sidebar = ({ currentView, setCurrentView, collapsed, setCollapsed }) => {
  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo">N</div>
        <span className="sidebar-brand">Nexus CRM</span>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => setCollapsed(!collapsed)}
          style={{ marginLeft: 'auto', color: 'rgba(255,255,255,0.7)' }}
        >
          <Icon name={collapsed ? 'chevronRight' : 'chevronLeft'} size={16} />
        </Button>
      </div>
      
      <nav className="sidebar-nav">
        {navGroups.map((group, i) => (
          <div key={i} className="nav-group">
            <div className="nav-group-title">{group.title}</div>
            {group.items.map((item) => (
              <div
                key={item.key}
                className={`nav-item ${currentView === item.key ? 'active' : ''}`}
                onClick={() => setCurrentView(item.key)}
                title={collapsed ? item.label : undefined}
              >
                <Icon name={item.icon} size={18} />
                <span className="nav-text">{item.label}</span>
              </div>
            ))}
          </div>
        ))}
      </nav>

      <div style={{ padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <div className="nav-item" onClick={() => setCurrentView('settings')}>
          <Icon name="settings" size={18} />
          <span className="nav-text">Settings</span>
        </div>
      </div>
    </aside>
  );
};

// ============================================================================
// TOPBAR COMPONENT
// ============================================================================

const Topbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);

  // Global search
  useEffect(() => {
    if (searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const results = await searchService.global(searchQuery, { limit: 10 });
        setSearchResults(results.data || []);
        setSearchOpen(true);
      } catch (err) {
        console.error('Search error:', err);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  return (
    <header className="topbar">
      <Button variant="ghost" className="mobile-menu" onClick={onMenuClick}>
        <Icon name="menu" />
      </Button>

      <div className="search-box" style={{ position: 'relative' }}>
        <Icon name="search" size={16} />
        <input
          type="text"
          placeholder="Search accounts, contacts, opportunities..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => searchResults.length > 0 && setSearchOpen(true)}
          onBlur={() => setTimeout(() => setSearchOpen(false), 200)}
        />
        
        {/* Search Results Dropdown */}
        {searchOpen && searchResults.length > 0 && (
          <div style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            background: 'var(--bg-primary)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-lg)',
            marginTop: '0.5rem',
            maxHeight: 400,
            overflow: 'auto',
            zIndex: 100,
          }}>
            {searchResults.map((result, i) => (
              <div
                key={i}
                style={{
                  padding: '0.75rem 1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  cursor: 'pointer',
                  borderBottom: '1px solid var(--border-color)',
                }}
                onMouseDown={() => {
                  // Navigate to record
                  toast.info(`Opening ${result.name}`);
                  setSearchQuery('');
                }}
              >
                <Avatar name={result.name} size="sm" />
                <div>
                  <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{result.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{result.object_type}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="topbar-actions">
        <Button variant="ghost" onClick={toggleTheme} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
          <Icon name={theme === 'light' ? 'moon' : 'sun'} />
        </Button>
        
        <Button variant="ghost" title="Notifications">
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
        </Button>

        <Dropdown
          trigger={
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <Avatar name={user?.name || 'User'} />
              <Icon name="chevronDown" size={14} />
            </div>
          }
        >
          <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border-color)' }}>
            <div style={{ fontWeight: 600 }}>{user?.name || 'Demo User'}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user?.email || 'demo@nexuscrm.com'}</div>
          </div>
          <DropdownItem icon="user">My Profile</DropdownItem>
          <DropdownItem icon="settings">Settings</DropdownItem>
          <DropdownItem icon="help">Help Center</DropdownItem>
          <div style={{ borderTop: '1px solid var(--border-color)', marginTop: '0.25rem', paddingTop: '0.25rem' }}>
            <DropdownItem icon="logOut" onClick={logout}>Sign Out</DropdownItem>
          </div>
        </Dropdown>
      </div>
    </header>
  );
};

// ============================================================================
// PAGE LOADER
// ============================================================================

const PageLoader = () => (
  <div style={{ 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center', 
    height: '50vh' 
  }}>
    <Spinner size={32} />
  </div>
);

// ============================================================================
// PLACEHOLDER PAGE
// ============================================================================

const PlaceholderPage = ({ title, icon }) => (
  <div style={{ textAlign: 'center', padding: '4rem' }}>
    <Icon name={icon || 'zap'} size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
    <h2 style={{ marginBottom: '0.5rem' }}>{title}</h2>
    <p style={{ color: 'var(--text-muted)' }}>This module is available in the full enterprise edition.</p>
  </div>
);

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================

const AppContent = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { toasts, removeToast } = useToast();

  // Render current page
  const renderPage = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'accounts':
        return <AccountsPage />;
      case 'contacts':
        return <ContactsPage />;
      case 'leads':
        return <LeadsPage />;
      case 'opportunities':
        return <OpportunitiesPage />;
      case 'cases':
        return <CasesPage />;
      case 'tasks':
        return <TasksPage />;
      case 'reports':
        return <ReportsPage />;
      case 'dashboards':
        return <DashboardsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <PlaceholderPage title={currentView.charAt(0).toUpperCase() + currentView.slice(1)} />;
    }
  };

  return (
    <div className="app">
      <Sidebar
        currentView={currentView}
        setCurrentView={setCurrentView}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
      />
      
      <main className={`main ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <Topbar onMenuClick={() => setMobileMenuOpen(!mobileMenuOpen)} />
        
        <div className="content">
          <Suspense fallback={<PageLoader />}>
            {renderPage()}
          </Suspense>
        </div>
      </main>

      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

// ============================================================================
// LOGIN PAGE
// ============================================================================

const LoginPage = () => {
  const { login } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState('demo@nexuscrm.com');
  const [password, setPassword] = useState('demo123');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await login(email, password);
      toast.success('Welcome back!');
    } catch (err) {
      toast.error('Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
    }}>
      <div style={{
        background: 'var(--bg-primary)',
        borderRadius: 'var(--radius-xl)',
        padding: '2.5rem',
        width: '100%',
        maxWidth: 400,
        boxShadow: 'var(--shadow-xl)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: 56,
            height: 56,
            background: 'linear-gradient(135deg, var(--primary), #8b5cf6)',
            borderRadius: 'var(--radius-lg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem',
            fontSize: '1.5rem',
            fontWeight: 700,
            color: 'white',
          }}>
            N
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.25rem' }}>Welcome to Nexus</h1>
          <p style={{ color: 'var(--text-muted)' }}>Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>
              Email
            </label>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>
              Password
            </label>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <Button type="submit" loading={loading} style={{ width: '100%' }}>
            Sign In
          </Button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          Demo credentials are pre-filled
        </p>
      </div>
    </div>
  );
};

// ============================================================================
// ROOT APP WITH PROVIDERS
// ============================================================================

const App = () => {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <AppWithAuth />
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
};

const AppWithAuth = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'var(--bg-secondary)'
      }}>
        <Spinner size={40} />
      </div>
    );
  }

  // For demo, always show the app (skip login)
  // In production: return isAuthenticated ? <AppContent /> : <LoginPage />;
  return <AppContent />;
};

export default App;
