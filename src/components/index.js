// ============================================================================
// NEXUS CRM/ERP - COMPONENTS INDEX
// Central export for all components
// ============================================================================

// UI Components
export * from './ui';

// Charts
export * from './charts';

// Builders
export { ReportBuilder } from './ReportBuilder';
export { DashboardBuilder } from './DashboardBuilder';
export { FlowBuilder } from './FlowBuilder';

// Record Views
export { RecordList } from './RecordList';
export { RecordDetail } from './RecordDetail';

// Communication
export { EmailComposer } from './EmailComposer';
export { NotificationBell, NotificationDropdown, NotificationsPage } from './NotificationCenter';

// AI Features
export { AIInsightsPanel } from './AIInsightsPanel';

// Activity
export { ActivityTimeline, CompactActivityFeed } from './ActivityTimeline';

// Search
export { GlobalSearchBar, AdvancedSearchPage } from './GlobalSearch';

// Data Tools
export { ImportWizard, ExportWizard } from './ImportExportWizard';

// Navigation
export { default as Navigation } from './Navigation';
