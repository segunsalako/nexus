// ============================================================================
// NEXUS CRM/ERP - COMPONENTS INDEX
// Export all view components for the application
// ============================================================================

// CRM Views - Sales & Customer Management
export {
  LeadsView,
  ContactsView,
  AccountsView,
  OpportunitiesView,
  CasesView,
} from './CRMViews.jsx';

// Marketing Views - Campaigns & Automation
export {
  CampaignsView,
  MarketingAutomationView,
  CDPView,
  KnowledgeBaseView,
} from './MarketingViews.jsx';

// Contract & Partner Views - CLM & PRM
export {
  ContractsCLMView,
  PartnersPRMView,
  SubscriptionsView,
} from './ContractPartnerViews.jsx';

// Field Service & RevOps Views
export {
  FieldServiceView,
  RevOpsView,
  ForecastingView,
  TerritoriesView,
} from './FieldServiceRevOpsViews.jsx';

// Extended ERP Views
export {
  AccountingDashboard,
  ManufacturingDashboard,
  HRPayrollDashboard,
  InventoryDashboard,
  AIInsightsDashboard,
  IntegrationsDashboard,
} from './ExtendedViews.jsx';

// ============================================================================
// VIEW REGISTRY - Maps view IDs to components
// ============================================================================

export const viewRegistry = {
  // Sales
  leads: 'LeadsView',
  contacts: 'ContactsView',
  accounts: 'AccountsView',
  opportunities: 'OpportunitiesView',
  
  // Service
  cases: 'CasesView',
  fieldservice: 'FieldServiceView',
  knowledge: 'KnowledgeBaseView',
  
  // Marketing
  campaigns: 'CampaignsView',
  automation: 'MarketingAutomationView',
  cdp: 'CDPView',
  
  // Contracts & Partners
  contracts: 'ContractsCLMView',
  subscriptions: 'SubscriptionsView',
  partners: 'PartnersPRMView',
  
  // Revenue Operations
  revops: 'RevOpsView',
  forecasting: 'ForecastingView',
  territories: 'TerritoriesView',
  
  // Finance & ERP
  accounting: 'AccountingDashboard',
  inventory: 'InventoryDashboard',
  manufacturing: 'ManufacturingDashboard',
  hr: 'HRPayrollDashboard',
  
  // Analytics & AI
  ai: 'AIInsightsDashboard',
  
  // Platform
  integrations: 'IntegrationsDashboard',
};

// ============================================================================
// NAVIGATION CONFIG
// ============================================================================

export const navigationConfig = [
  {
    title: 'Sales',
    items: [
      { id: 'dashboard', icon: 'home', label: 'Dashboard' },
      { id: 'leads', icon: 'target', label: 'Leads' },
      { id: 'contacts', icon: 'users', label: 'Contacts' },
      { id: 'accounts', icon: 'building', label: 'Accounts' },
      { id: 'opportunities', icon: 'briefcase', label: 'Opportunities' },
      { id: 'quotes', icon: 'fileText', label: 'Quotes (CPQ)' },
    ],
  },
  {
    title: 'Revenue Ops',
    items: [
      { id: 'revops', icon: 'trendingUp', label: 'RevOps Dashboard' },
      { id: 'forecasting', icon: 'activity', label: 'Forecasting' },
      { id: 'territories', icon: 'globe', label: 'Territories' },
    ],
  },
  {
    title: 'Service',
    items: [
      { id: 'cases', icon: 'headphones', label: 'Cases' },
      { id: 'fieldservice', icon: 'tool', label: 'Field Service' },
      { id: 'knowledge', icon: 'book', label: 'Knowledge Base' },
    ],
  },
  {
    title: 'Marketing',
    items: [
      { id: 'campaigns', icon: 'zap', label: 'Campaigns' },
      { id: 'automation', icon: 'workflow', label: 'Automation' },
      { id: 'cdp', icon: 'users', label: 'Customer Data' },
    ],
  },
  {
    title: 'Contracts',
    items: [
      { id: 'contracts', icon: 'fileContract', label: 'Contracts (CLM)' },
      { id: 'subscriptions', icon: 'repeat', label: 'Subscriptions' },
    ],
  },
  {
    title: 'Partners',
    items: [
      { id: 'partners', icon: 'handshake', label: 'Partners (PRM)' },
      { id: 'dealreg', icon: 'clipboard', label: 'Deal Registration' },
    ],
  },
  {
    title: 'Finance',
    items: [
      { id: 'accounting', icon: 'dollarSign', label: 'Accounting' },
      { id: 'invoices', icon: 'fileText', label: 'Invoices' },
      { id: 'payments', icon: 'creditCard', label: 'Payments' },
    ],
  },
  {
    title: 'Operations',
    items: [
      { id: 'inventory', icon: 'package', label: 'Inventory' },
      { id: 'orders', icon: 'shoppingCart', label: 'Orders' },
      { id: 'manufacturing', icon: 'factory', label: 'Manufacturing' },
      { id: 'hr', icon: 'userCheck', label: 'HR & Payroll' },
    ],
  },
  {
    title: 'Analytics',
    items: [
      { id: 'reports', icon: 'barChart', label: 'Reports' },
      { id: 'dashboards', icon: 'pieChart', label: 'Dashboards' },
      { id: 'ai', icon: 'brain', label: 'AI Insights' },
    ],
  },
  {
    title: 'Platform',
    items: [
      { id: 'integrations', icon: 'share2', label: 'Integrations' },
      { id: 'workflows', icon: 'workflow', label: 'Workflows' },
      { id: 'settings', icon: 'settings', label: 'Settings' },
    ],
  },
];

export default {
  viewRegistry,
  navigationConfig,
};
