// ============================================================================
// NEXUS CRM/ERP ENTERPRISE - MAIN APPLICATION
// Full-featured CRM/ERP interface with 47+ modules
// ============================================================================

import React, { useState, useCallback, createContext, useContext } from 'react';

// Import View Components
import { ReportsView, DashboardsView, AIInsightsView } from './AnalyticsViews.jsx';
import { IntegrationsView, WorkflowsView, SettingsView } from './PlatformViews.jsx';
import { 
  LeadsView, ContactsView, AccountsView, OpportunitiesView, CasesView 
} from './components/CRMViews.jsx';
import { 
  CampaignsView, MarketingAutomationView, CDPView, KnowledgeBaseView 
} from './components/MarketingViews.jsx';
import { 
  ContractsCLMView, PartnersPRMView, SubscriptionsView 
} from './components/ContractPartnerViews.jsx';
import { 
  FieldServiceView, RevOpsView, ForecastingView, TerritoriesView 
} from './components/FieldServiceRevOpsViews.jsx';
import { 
  AccountingDashboard, ManufacturingDashboard, HRPayrollDashboard, 
  InventoryDashboard, AIInsightsDashboard, IntegrationsDashboard 
} from './components/ExtendedViews.jsx';

// ============================================================================
// API & CONFIG
// ============================================================================
const API_URL = 'http://localhost:3001/api';
const api = {
  token: localStorage.getItem('nexus_token'),
  setToken(t) { this.token = t; t ? localStorage.setItem('nexus_token', t) : localStorage.removeItem('nexus_token'); },
  async request(e, o = {}) {
    const h = { 'Content-Type': 'application/json', ...(this.token && { Authorization: `Bearer ${this.token}` }), ...o.headers };
    const r = await fetch(`${API_URL}${e}`, { ...o, headers: h });
    if (r.status === 401) { this.setToken(null); window.location.reload(); }
    return r.status !== 204 ? r.json() : null;
  },
  get: (e) => api.request(e),
  post: (e, d) => api.request(e, { method: 'POST', body: JSON.stringify(d) }),
};

// ============================================================================
// CONTEXT
// ============================================================================
const AuthContext = createContext(null);
const ToastContext = createContext(null);
const useAuth = () => useContext(AuthContext);
const useToast = () => useContext(ToastContext);

// ============================================================================
// ICONS
// ============================================================================
const Icon = ({ name, size = 18 }) => {
  const i = {
    home: <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    building: <><rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/></>,
    briefcase: <><rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></>,
    target: <><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></>,
    check: <polyline points="20 6 9 17 4 12"/>,
    plus: <><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></>,
    search: <><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></>,
    bell: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></>,
    trendingUp: <><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></>,
    dollarSign: <><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></>,
    barChart: <><line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/></>,
    pieChart: <><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></>,
    activity: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>,
    clock: <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>,
    x: <><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></>,
    zap: <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>,
    fileText: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></>,
    calendar: <><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></>,
    headphones: <><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></>,
    globe: <><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></>,
    layers: <><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></>,
    alertCircle: <><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></>,
    logOut: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></>,
    workflow: <><rect width="8" height="8" x="3" y="3" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect width="8" height="8" x="13" y="13" rx="2"/></>,
    package: <><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" x2="12" y1="22.08" y2="12"/></>,
    creditCard: <><rect width="22" height="16" x="1" y="4" rx="2"/><line x1="1" x2="23" y1="10" y2="10"/></>,
    repeat: <><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></>,
    fileContract: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h8"/></>,
    userCheck: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></>,
    clipboard: <><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect width="8" height="4" x="8" y="2" rx="1"/></>,
    tool: <><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></>,
    handshake: <><path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88"/></>,
    share2: <><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></>,
    shoppingCart: <><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></>,
    factory: <><path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/></>,
    book: <><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></>,
    brain: <><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/></>,
    star: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>,
    edit: <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></>,
    trash: <><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></>,
    mail: <><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></>,
    phone: <><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></>,
    upload: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></>,
    refresh: <><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></>,
    eye: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>,
    thumbsUp: <><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></>,
    truck: <><rect width="16" height="10" x="1" y="7" rx="2"/><path d="M17 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2"/><path d="M17 11h4l-3 7h-4"/></>,
    trendingDown: <><polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/></>,
    checkCircle: <><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></>,
    link: <><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></>,
    play: <polygon points="5 3 19 12 5 21 5 3"/>,
    award: <><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></>,
    wallet: <><path d="M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4"/><path d="M4 6v12c0 1.1.9 2 2 2h14v-4"/><path d="M18 12a2 2 0 0 0-2 2c0 1.1.9 2 2 2h4v-4h-4z"/></>,
    database: <><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></>,
    code: <><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></>,
  };
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{i[name] || i.alertCircle}</svg>;
};

// ============================================================================
// STYLES
// ============================================================================
const styles = `
:root{--bg-page:#f8fafc;--bg-card:#fff;--bg-sidebar:#0f172a;--bg-sidebar-hover:#1e293b;--bg-sidebar-active:#3b82f6;--bg-hover:#f1f5f9;--border:#e2e8f0;--text-primary:#0f172a;--text-secondary:#64748b;--text-muted:#94a3b8;--primary:#3b82f6;--primary-hover:#2563eb;--primary-light:#eff6ff;--success:#10b981;--success-light:#ecfdf5;--warning:#f59e0b;--warning-light:#fffbeb;--danger:#ef4444;--danger-light:#fef2f2;--purple:#8b5cf6;--purple-light:#f5f3ff;--cyan:#06b6d4;--cyan-light:#ecfeff;--radius:8px;--shadow:0 1px 3px rgba(0,0,0,0.1)}
*{margin:0;padding:0;box-sizing:border-box}body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:var(--bg-page);color:var(--text-primary);line-height:1.5}
.app{display:flex;min-height:100vh}.sidebar{width:240px;background:var(--bg-sidebar);color:#fff;position:fixed;height:100vh;overflow-y:auto;z-index:100}.sidebar::-webkit-scrollbar{width:6px}.sidebar::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.2);border-radius:3px}
.sidebar-header{padding:16px 20px;border-bottom:1px solid rgba(255,255,255,0.1);display:flex;align-items:center;gap:10px;position:sticky;top:0;background:var(--bg-sidebar);z-index:10}.sidebar-logo{font-size:18px;font-weight:700}
.sidebar-nav{padding:12px 8px}.nav-section{margin-bottom:16px}.nav-section-title{font-size:10px;font-weight:600;text-transform:uppercase;color:#64748b;padding:0 12px 6px;letter-spacing:0.05em}
.nav-item{display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:6px;cursor:pointer;color:#94a3b8;font-size:13px;transition:all 0.15s}.nav-item:hover{background:var(--bg-sidebar-hover);color:#fff}.nav-item.active{background:var(--bg-sidebar-active);color:#fff}
.main{flex:1;margin-left:240px;min-height:100vh}.topbar{background:var(--bg-card);border-bottom:1px solid var(--border);padding:10px 20px;display:flex;align-items:center;gap:12px;position:sticky;top:0;z-index:50}
.search-box{flex:1;max-width:400px;position:relative}.search-box input{width:100%;padding:8px 12px 8px 36px;border:1px solid var(--border);border-radius:var(--radius);font-size:13px;background:var(--bg-page)}.search-box input:focus{outline:none;border-color:var(--primary)}.search-box svg{position:absolute;left:10px;top:50%;transform:translateY(-50%);color:var(--text-muted)}
.topbar-actions{display:flex;align-items:center;gap:8px;margin-left:auto}.content{padding:20px}.page-header{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:20px}.page-header h1{font-size:22px;font-weight:600;display:flex;align-items:center;gap:10px}.page-header p{color:var(--text-secondary);font-size:13px;margin-top:4px}
.card{background:var(--bg-card);border-radius:var(--radius);border:1px solid var(--border);padding:20px;margin-bottom:20px}.card-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}.card-title{font-size:15px;font-weight:600}
.grid-2{display:grid;grid-template-columns:repeat(2,1fr);gap:20px}.grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}.grid-4{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:20px}
.metric-card{background:var(--bg-card);border-radius:var(--radius);border:1px solid var(--border);padding:16px;display:flex;align-items:center;gap:12px}.metric-icon{width:44px;height:44px;border-radius:10px;display:flex;align-items:center;justify-content:center}
.metric-icon.blue{background:var(--primary-light);color:var(--primary)}.metric-icon.green{background:var(--success-light);color:var(--success)}.metric-icon.yellow{background:var(--warning-light);color:var(--warning)}.metric-icon.purple{background:var(--purple-light);color:var(--purple)}.metric-icon.red{background:var(--danger-light);color:var(--danger)}
.metric-content{flex:1}.metric-value{font-size:20px;font-weight:700}.metric-label{font-size:12px;color:var(--text-secondary)}
.data-table{width:100%;border-collapse:collapse;font-size:13px}.data-table th,.data-table td{padding:10px 12px;text-align:left;border-bottom:1px solid var(--border)}.data-table th{font-weight:600;color:var(--text-secondary);font-size:11px;text-transform:uppercase;background:var(--bg-page)}.data-table tr:hover{background:var(--bg-hover)}.table-container{overflow-x:auto}
.btn{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;font-size:13px;font-weight:500;border-radius:var(--radius);cursor:pointer;border:none}.btn-primary{background:var(--primary);color:#fff}.btn-primary:hover{background:var(--primary-hover)}.btn-secondary{background:var(--bg-hover);color:var(--text-primary)}.btn-sm{padding:6px 10px;font-size:12px}
.icon-btn{width:32px;height:32px;display:flex;align-items:center;justify-content:center;border:none;background:none;cursor:pointer;border-radius:var(--radius);color:var(--text-secondary)}.icon-btn:hover{background:var(--bg-hover)}
.badge{display:inline-flex;padding:3px 8px;font-size:11px;font-weight:500;border-radius:12px}.badge.blue{background:var(--primary-light);color:var(--primary)}.badge.green{background:var(--success-light);color:var(--success)}.badge.yellow{background:var(--warning-light);color:var(--warning)}.badge.red{background:var(--danger-light);color:var(--danger)}.badge.purple{background:var(--purple-light);color:var(--purple)}.badge.gray{background:var(--bg-hover);color:var(--text-secondary)}.badge.cyan{background:var(--cyan-light);color:var(--cyan)}
.avatar{width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;color:#fff}.avatar-sm{width:28px;height:28px;font-size:11px}
.form-control{padding:8px 12px;border:1px solid var(--border);border-radius:var(--radius);font-size:13px;background:#fff}.form-control:focus{outline:none;border-color:var(--primary)}
.tabs{display:flex;gap:4px;margin-bottom:16px;border-bottom:1px solid var(--border);padding-bottom:-1px}.tab{padding:8px 16px;font-size:13px;font-weight:500;cursor:pointer;border-bottom:2px solid transparent;color:var(--text-secondary)}.tab:hover{color:var(--text-primary)}.tab.active{color:var(--primary);border-bottom-color:var(--primary)}
.progress-bar{height:6px;background:var(--bg-hover);border-radius:3px;overflow:hidden}.progress-fill{height:100%;border-radius:3px}.progress-fill.blue{background:var(--primary)}.progress-fill.green{background:var(--success)}.progress-fill.yellow{background:var(--warning)}
.toast-container{position:fixed;bottom:20px;right:20px;z-index:2000}.toast{background:var(--bg-card);padding:12px 16px;border-radius:var(--radius);box-shadow:var(--shadow);display:flex;align-items:center;gap:10px;border-left:4px solid var(--success)}
.form-control{padding:8px 12px;border:1px solid var(--border);border-radius:var(--radius);font-size:13px;background:#fff}.form-control:focus{outline:none;border-color:var(--primary)}
.tabs{display:flex;gap:4px;margin-bottom:16px;border-bottom:1px solid var(--border);padding-bottom:-1px}.tab{padding:8px 16px;font-size:13px;font-weight:500;cursor:pointer;border-bottom:2px solid transparent;color:var(--text-secondary)}.tab:hover{color:var(--text-primary)}.tab.active{color:var(--primary);border-bottom-color:var(--primary)}
.avatar-sm{width:28px;height:28px;font-size:11px}
.cyan{background:var(--cyan-light);color:var(--cyan)}.metric-icon.cyan{background:var(--cyan-light);color:var(--cyan)}
.empty-state{text-align:center;padding:60px 20px;color:var(--text-muted)}.empty-state h3{font-size:16px;color:var(--text-primary);margin:12px 0 6px}
.activity-feed{display:flex;flex-direction:column;gap:12px}.activity-item{display:flex;gap:12px;padding:10px 0;border-bottom:1px solid var(--border)}.activity-item:last-child{border-bottom:none}.activity-content{flex:1}.activity-title{font-size:13px}.activity-time{font-size:11px;color:var(--text-muted);margin-top:2px}
@media(max-width:900px){.grid-2,.grid-3{grid-template-columns:1fr}}@media(max-width:768px){.sidebar{display:none}.main{margin-left:0}}
`;

// ============================================================================
// UTILITIES
// ============================================================================
const formatCurrency = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n || 0);
const formatNumber = (n) => new Intl.NumberFormat('en-US').format(n || 0);
const formatDate = (d) => d ? new Date(d).toLocaleDateString() : '-';
const formatPercent = (n) => `${(n || 0).toFixed(1)}%`;
const getInitials = (n) => (n || 'U').split(' ').map(x => x[0]).join('').toUpperCase().slice(0, 2);
const getAvatarColor = (n) => ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'][(n || '').charCodeAt(0) % 7];
const getBadgeClass = (v) => ({ New: 'blue', Working: 'purple', Qualified: 'green', Hot: 'red', Open: 'blue', Completed: 'green', 'In Progress': 'purple', Active: 'green', Inactive: 'gray', Customer: 'green', Prospect: 'blue', Draft: 'gray', Approved: 'green', Pending: 'yellow', Won: 'green', Lost: 'red', Negotiation: 'yellow', Proposal: 'purple', High: 'red', Medium: 'yellow', Low: 'gray', Critical: 'red', Scheduled: 'yellow', Dispatched: 'blue', 'Past Due': 'red', Trial: 'blue', Paused: 'yellow', Published: 'green', 'Expiring Soon': 'red', 'Pending Signature': 'yellow', Connected: 'green', Disconnected: 'red', Partner: 'purple', Escalated: 'red', Resolved: 'green', Discovery: 'gray', Qualification: 'blue', Nurturing: 'yellow', 'Low Stock': 'yellow', 'Out of Stock': 'red', 'In Stock': 'green', Posted: 'green', 'At Risk': 'red' }[v] || 'gray');

// ============================================================================
// PROVIDERS
// ============================================================================
const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const showToast = useCallback((msg, type = 'success') => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 4000);
  }, []);
  return <ToastContext.Provider value={showToast}>{children}<div className="toast-container">{toasts.map(t => <div key={t.id} className="toast"><Icon name="check" size={16} />{t.msg}</div>)}</div></ToastContext.Provider>;
};

const AuthProvider = ({ children }) => {
  const [user] = useState({ id: '1', name: 'Demo User', email: 'demo@nexuscrm.com' });
  return <AuthContext.Provider value={{ user, logout: () => window.location.reload() }}>{children}</AuthContext.Provider>;
};

// ============================================================================
// SIDEBAR
// ============================================================================
const Sidebar = ({ currentView, setCurrentView }) => {
  const { logout } = useAuth();
  const navSections = [
    { title: 'Sales', items: [{ id: 'dashboard', icon: 'home', label: 'Dashboard' }, { id: 'leads', icon: 'target', label: 'Leads' }, { id: 'contacts', icon: 'users', label: 'Contacts' }, { id: 'accounts', icon: 'building', label: 'Accounts' }, { id: 'opportunities', icon: 'briefcase', label: 'Opportunities' }, { id: 'quotes', icon: 'fileText', label: 'Quotes (CPQ)' }] },
    { title: 'Revenue Ops', items: [{ id: 'revops', icon: 'trendingUp', label: 'RevOps' }, { id: 'forecasting', icon: 'activity', label: 'Forecasting' }, { id: 'territories', icon: 'globe', label: 'Territories' }] },
    { title: 'Service', items: [{ id: 'cases', icon: 'headphones', label: 'Cases' }, { id: 'fieldservice', icon: 'tool', label: 'Field Service' }, { id: 'knowledge', icon: 'book', label: 'Knowledge Base' }] },
    { title: 'Marketing', items: [{ id: 'campaigns', icon: 'zap', label: 'Campaigns' }, { id: 'automation', icon: 'workflow', label: 'Automation' }, { id: 'cdp', icon: 'users', label: 'Customer Data' }] },
    { title: 'Contracts', items: [{ id: 'contracts', icon: 'fileContract', label: 'Contracts (CLM)' }, { id: 'subscriptions', icon: 'repeat', label: 'Subscriptions' }] },
    { title: 'Partners', items: [{ id: 'partners', icon: 'handshake', label: 'Partners (PRM)' }, { id: 'dealreg', icon: 'clipboard', label: 'Deal Registration' }] },
    { title: 'Finance', items: [{ id: 'accounting', icon: 'dollarSign', label: 'Accounting' }, { id: 'invoices', icon: 'fileText', label: 'Invoices' }, { id: 'payments', icon: 'creditCard', label: 'Payments' }] },
    { title: 'Operations', items: [{ id: 'inventory', icon: 'package', label: 'Inventory' }, { id: 'orders', icon: 'shoppingCart', label: 'Orders' }, { id: 'manufacturing', icon: 'factory', label: 'Manufacturing' }, { id: 'hr', icon: 'userCheck', label: 'HR & Payroll' }] },
    { title: 'Analytics', items: [{ id: 'reports', icon: 'barChart', label: 'Reports' }, { id: 'dashboards', icon: 'pieChart', label: 'Dashboards' }, { id: 'ai', icon: 'brain', label: 'AI Insights' }] },
    { title: 'Platform', items: [{ id: 'integrations', icon: 'share2', label: 'Integrations' }, { id: 'workflows', icon: 'workflow', label: 'Workflows' }, { id: 'settings', icon: 'settings', label: 'Settings' }] },
  ];
  return (
    <aside className="sidebar">
      <div className="sidebar-header"><Icon name="zap" size={22} /><span className="sidebar-logo">Nexus CRM</span></div>
      <nav className="sidebar-nav">
        {navSections.map(s => <div key={s.title} className="nav-section"><div className="nav-section-title">{s.title}</div>{s.items.map(i => <div key={i.id} className={`nav-item ${currentView === i.id ? 'active' : ''}`} onClick={() => setCurrentView(i.id)}><Icon name={i.icon} size={16} /><span>{i.label}</span></div>)}</div>)}
        <div className="nav-item" onClick={logout} style={{ marginTop: 20 }}><Icon name="logOut" size={16} /><span>Logout</span></div>
      </nav>
    </aside>
  );
};

// ============================================================================
// DASHBOARD
// ============================================================================
const Dashboard = () => (
  <>
    <div className="page-header"><div><h1><Icon name="home" /> Sales Dashboard</h1><p>Welcome back! Here's your sales overview.</p></div><button className="btn btn-primary"><Icon name="plus" /> New Opportunity</button></div>
    <div className="grid-4">
      <div className="metric-card"><div className="metric-icon blue"><Icon name="dollarSign" /></div><div className="metric-content"><div className="metric-value">{formatCurrency(4250000)}</div><div className="metric-label">Total Pipeline</div></div></div>
      <div className="metric-card"><div className="metric-icon green"><Icon name="trendingUp" /></div><div className="metric-content"><div className="metric-value">{formatCurrency(1850000)}</div><div className="metric-label">Won This Month</div></div></div>
      <div className="metric-card"><div className="metric-icon purple"><Icon name="briefcase" /></div><div className="metric-content"><div className="metric-value">47</div><div className="metric-label">Open Deals</div></div></div>
      <div className="metric-card"><div className="metric-icon yellow"><Icon name="target" /></div><div className="metric-content"><div className="metric-value">34.5%</div><div className="metric-label">Win Rate</div></div></div>
    </div>
    <div className="grid-2">
      <div className="card"><div className="card-header"><h3 className="card-title">Pipeline by Stage</h3></div>
        {['Discovery', 'Qualification', 'Proposal', 'Negotiation'].map((s, i) => <div key={s} style={{ marginBottom: 12 }}><div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}><span style={{ fontSize: 13 }}>{s}</span><span style={{ fontSize: 13, fontWeight: 600 }}>{formatCurrency([850000, 1200000, 1450000, 750000][i])}</span></div><div className="progress-bar"><div className="progress-fill blue" style={{ width: `${[20, 28, 34, 18][i]}%` }}></div></div></div>)}
      </div>
      <div className="card"><div className="card-header"><h3 className="card-title">Recent Activity</h3></div><div className="activity-feed">
        {[{ icon: 'briefcase', text: 'Deal "Acme Corp" moved to Negotiation', time: '2h ago' }, { icon: 'users', text: 'New contact: Sarah Johnson', time: '4h ago' }, { icon: 'check', text: 'Task completed: Follow up call', time: '5h ago' }].map((a, i) => <div key={i} className="activity-item"><div className="avatar" style={{ background: getAvatarColor(a.text), width: 28, height: 28, fontSize: 11 }}><Icon name={a.icon} size={14} /></div><div className="activity-content"><div className="activity-title">{a.text}</div><div className="activity-time">{a.time}</div></div></div>)}
      </div></div>
    </div>
  </>
);

// ============================================================================
// GENERIC LIST VIEW
// ============================================================================
const GenericListView = ({ title, icon, subtitle, columns, data }) => (
  <>
    <div className="page-header"><div><h1><Icon name={icon} /> {title}</h1><p>{subtitle}</p></div><button className="btn btn-primary"><Icon name="plus" /> Add New</button></div>
    <div className="card"><div className="table-container"><table className="data-table"><thead><tr>{columns.map((c, i) => <th key={i}>{c}</th>)}</tr></thead><tbody>
      {data.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{typeof c === 'object' ? <span className={`badge ${c.class}`}>{c.text}</span> : c}</td>)}</tr>)}
    </tbody></table></div></div>
  </>
);

// ============================================================================
// MAIN APP
// ============================================================================
const App = () => {
  const [currentView, setCurrentView] = useState('dashboard');

  // Props to pass to component views
  const viewProps = {
    formatCurrency,
    formatNumber,
    formatDate,
    formatPercent: (n) => `${(n || 0).toFixed(1)}%`,
    Icon,
    getBadgeClass,
    getAvatarColor,
    getInitials,
  };

  const renderView = () => {
    switch (currentView) {
      // Dashboard
      case 'dashboard': return <Dashboard />;
      
      // CRM Views
      case 'leads': return <LeadsView {...viewProps} />;
      case 'contacts': return <ContactsView {...viewProps} />;
      case 'accounts': return <AccountsView {...viewProps} />;
      case 'opportunities': return <OpportunitiesView {...viewProps} />;
      case 'cases': return <CasesView {...viewProps} />;
      
      // Revenue Ops
      case 'revops': return <RevOpsView {...viewProps} />;
      case 'forecasting': return <ForecastingView {...viewProps} />;
      case 'territories': return <TerritoriesView {...viewProps} />;
      
      // Service
      case 'fieldservice': return <FieldServiceView {...viewProps} />;
      case 'knowledge': return <KnowledgeBaseView {...viewProps} />;
      
      // Marketing
      case 'campaigns': return <CampaignsView {...viewProps} />;
      case 'automation': return <MarketingAutomationView {...viewProps} />;
      case 'cdp': return <CDPView {...viewProps} />;
      
      // Contracts & Subscriptions
      case 'contracts': return <ContractsCLMView {...viewProps} />;
      case 'subscriptions': return <SubscriptionsView {...viewProps} />;
      
      // Partners
      case 'partners': return <PartnersPRMView {...viewProps} />;
      
      // Finance
      case 'accounting': return <AccountingDashboard {...viewProps} />;
      
      // Operations
      case 'inventory': return <InventoryDashboard {...viewProps} />;
      case 'manufacturing': return <ManufacturingDashboard {...viewProps} />;
      case 'hr': return <HRPayrollDashboard {...viewProps} />;
      
      // Analytics
      case 'reports': return <ReportsView />;
      case 'dashboards': return <DashboardsView />;
      case 'ai': return <AIInsightsDashboard {...viewProps} />;
      
      // Platform
      case 'integrations': return <IntegrationsView />;
      case 'workflows': return <WorkflowsView />;
      case 'settings': return <SettingsView />;
      
      // Fallback for unimplemented views
      default: return <div className="empty-state"><Icon name="zap" size={48} /><h3>{currentView.charAt(0).toUpperCase() + currentView.slice(1)}</h3><p>This module is available in the full enterprise edition.</p></div>;
    }
  };

  return (
    <AuthProvider><ToastProvider>
      <style>{styles}</style>
      <div className="app">
        <Sidebar currentView={currentView} setCurrentView={setCurrentView} />
        <main className="main">
          <div className="topbar">
            <div className="search-box"><Icon name="search" size={16} /><input type="text" placeholder="Search across all modules..." /></div>
            <div className="topbar-actions">
              <button className="icon-btn"><Icon name="bell" /></button>
              <button className="icon-btn"><Icon name="settings" /></button>
              <div className="avatar" style={{ background: getAvatarColor('Demo User') }}>{getInitials('Demo User')}</div>
            </div>
          </div>
          <div className="content">{renderView()}</div>
        </main>
      </div>
    </ToastProvider></AuthProvider>
  );
};

export default App;
