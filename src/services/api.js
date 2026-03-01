// ============================================================================
// NEXUS CRM/ERP - API SERVICE LAYER
// Comprehensive API client for all backend services
// ============================================================================

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class ApiClient {
  constructor() {
    this.baseUrl = API_URL;
    this.token = localStorage.getItem('nexus_token');
    this.refreshToken = localStorage.getItem('nexus_refresh_token');
  }

  setToken(token, refreshToken = null) {
    this.token = token;
    this.refreshToken = refreshToken;
    if (token) {
      localStorage.setItem('nexus_token', token);
      if (refreshToken) localStorage.setItem('nexus_refresh_token', refreshToken);
    } else {
      localStorage.removeItem('nexus_token');
      localStorage.removeItem('nexus_refresh_token');
    }
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    
    const headers = {
      'Content-Type': 'application/json',
      ...(this.token && { Authorization: `Bearer ${this.token}` }),
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      // Handle 401 - try to refresh token
      if (response.status === 401 && this.refreshToken) {
        const refreshed = await this.refreshAccessToken();
        if (refreshed) {
          headers.Authorization = `Bearer ${this.token}`;
          return fetch(url, { ...options, headers }).then(this.handleResponse);
        }
        this.setToken(null);
        window.location.href = '/login';
        return;
      }

      return this.handleResponse(response);
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  async handleResponse(response) {
    if (response.status === 204) return null;
    
    const data = await response.json();
    
    if (!response.ok) {
      const error = new Error(data.message || data.error || 'API Error');
      error.status = response.status;
      error.data = data;
      throw error;
    }
    
    return data;
  }

  async refreshAccessToken() {
    try {
      const response = await fetch(`${this.baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: this.refreshToken }),
      });
      
      if (response.ok) {
        const { token, refreshToken } = await response.json();
        this.setToken(token, refreshToken);
        return true;
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
    }
    return false;
  }

  // HTTP Methods
  get(endpoint, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;
    return this.request(url);
  }

  post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  patch(endpoint, data) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
}

// Singleton instance
const api = new ApiClient();

// ============================================================================
// ENTITY SERVICES
// ============================================================================

// Generic CRUD service factory
const createEntityService = (entityPath) => ({
  list: (params = {}) => api.get(`/${entityPath}`, params),
  get: (id, params = {}) => api.get(`/${entityPath}/${id}`, params),
  create: (data) => api.post(`/${entityPath}`, data),
  update: (id, data) => api.patch(`/${entityPath}/${id}`, data),
  delete: (id) => api.delete(`/${entityPath}/${id}`),
  bulkCreate: (records) => api.post(`/${entityPath}/bulk`, { records }),
  bulkUpdate: (ids, updates) => api.patch(`/${entityPath}/bulk`, { ids, updates }),
  bulkDelete: (ids) => api.delete(`/${entityPath}/bulk`, { body: JSON.stringify({ ids }) }),
});

// CRM Services
export const accountsService = {
  ...createEntityService('accounts'),
  getContacts: (id) => api.get(`/accounts/${id}/contacts`),
  getOpportunities: (id) => api.get(`/accounts/${id}/opportunities`),
  getCases: (id) => api.get(`/accounts/${id}/cases`),
  getActivities: (id) => api.get(`/accounts/${id}/activities`),
  getHierarchy: (id) => api.get(`/accounts/${id}/hierarchy`),
  merge: (masterId, mergeIds) => api.post(`/accounts/${masterId}/merge`, { mergeIds }),
  clone: (id, options) => api.post(`/accounts/${id}/clone`, options),
};

export const contactsService = {
  ...createEntityService('contacts'),
  getActivities: (id) => api.get(`/contacts/${id}/activities`),
};

export const leadsService = {
  ...createEntityService('leads'),
  convert: (id, options) => api.post(`/leads/${id}/convert`, options),
};

export const opportunitiesService = {
  ...createEntityService('opportunities'),
  addProduct: (id, product) => api.post(`/opportunities/${id}/products`, product),
  removeProduct: (id, productId) => api.delete(`/opportunities/${id}/products/${productId}`),
  addContactRole: (id, contact) => api.post(`/opportunities/${id}/contacts`, contact),
  getPipelineSummary: () => api.get('/opportunities/pipeline/summary'),
};

export const casesService = {
  ...createEntityService('cases'),
  addComment: (id, body, isPublic = false) => api.post(`/cases/${id}/comments`, { body, is_public: isPublic }),
  getComments: (id) => api.get(`/cases/${id}/comments`),
  escalate: (id, data) => api.post(`/cases/${id}/escalate`, data),
  getMetrics: () => api.get('/cases/metrics/summary'),
};

export const tasksService = {
  ...createEntityService('tasks'),
  getMy: () => api.get('/tasks/my'),
  complete: (id) => api.post(`/tasks/${id}/complete`),
};

export const eventsService = {
  ...createEntityService('events'),
  getCalendar: (start, end) => api.get('/events/calendar', { start, end }),
};

// Marketing Services
export const campaignsService = {
  ...createEntityService('campaigns'),
  addMember: (id, member) => api.post(`/campaigns/${id}/members`, member),
  getROI: (id) => api.get(`/campaigns/${id}/roi`),
};

// Commerce Services
export const productsService = createEntityService('products');

export const quotesService = {
  ...createEntityService('quotes'),
  addItem: (id, item) => api.post(`/quotes/${id}/items`, item),
  removeItem: (id, itemId) => api.delete(`/quotes/${id}/items/${itemId}`),
  convertToOrder: (id) => api.post(`/quotes/${id}/convert-to-order`),
};

export const ordersService = {
  ...createEntityService('orders'),
  activate: (id) => api.post(`/orders/${id}/activate`),
  createInvoice: (id) => api.post(`/orders/${id}/invoice`),
};

export const invoicesService = {
  ...createEntityService('invoices'),
  recordPayment: (id, payment) => api.post(`/invoices/${id}/payments`, payment),
  send: (id) => api.post(`/invoices/${id}/send`),
  getOverdueSummary: () => api.get('/invoices/summary/overdue'),
};

// Analytics Services
export const reportsService = {
  ...createEntityService('reports'),
  run: (id, options = {}) => api.post(`/reports/${id}/run`, options),
  export: (id, format = 'csv') => api.post(`/reports/${id}/export`, { format }),
  clone: (id) => api.post(`/reports/${id}/clone`),
};

export const dashboardsService = {
  ...createEntityService('dashboards'),
  addComponent: (id, component) => api.post(`/dashboards/${id}/components`, component),
  updateComponent: (id, componentId, data) => api.patch(`/dashboards/${id}/components/${componentId}`, data),
  removeComponent: (id, componentId) => api.delete(`/dashboards/${id}/components/${componentId}`),
  refresh: (id) => api.post(`/dashboards/${id}/refresh`),
};

// Automation Services
export const flowsService = {
  ...createEntityService('flows'),
  activate: (id) => api.post(`/flows/${id}/activate`),
  deactivate: (id) => api.post(`/flows/${id}/deactivate`),
  addElement: (id, element) => api.post(`/flows/${id}/elements`, element),
  addConnector: (id, connector) => api.post(`/flows/${id}/connectors`, connector),
  run: (id, options = {}) => api.post(`/flows/${id}/run`, options),
};

export const approvalsService = {
  getPending: () => api.get('/approvals/pending'),
  getSubmitted: () => api.get('/approvals/submitted'),
  get: (id) => api.get(`/approvals/${id}`),
  submit: (data) => api.post('/approvals/submit', data),
  approve: (id, comments) => api.post(`/approvals/${id}/approve`, { comments }),
  reject: (id, comments) => api.post(`/approvals/${id}/reject`, { comments }),
  recall: (id) => api.post(`/approvals/${id}/recall`),
  reassign: (id, newApproverId, comments) => api.post(`/approvals/${id}/reassign`, { new_approver_id: newApproverId, comments }),
};

// User & Auth Services
export const usersService = {
  ...createEntityService('users'),
  getMe: () => api.get('/users/me'),
  deactivate: (id) => api.post(`/users/${id}/deactivate`),
  activate: (id) => api.post(`/users/${id}/activate`),
  resetPassword: (id, newPassword) => api.post(`/users/${id}/reset-password`, { new_password: newPassword }),
  getRoles: () => api.get('/users/roles/list'),
  getProfiles: () => api.get('/users/profiles/list'),
};

export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  logout: () => api.post('/auth/logout'),
  register: (data) => api.post('/auth/register', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),
  verifyEmail: (token) => api.post('/auth/verify-email', { token }),
};

// Search Service
export const searchService = {
  global: (query, options = {}) => api.get('/search', { q: query, ...options }),
  object: (objectType, query, options = {}) => api.get(`/search/${objectType}`, { q: query, ...options }),
  typeahead: (objectType, query) => api.get(`/search/typeahead/${objectType}`, { q: query }),
  getRecent: (limit = 10) => api.get('/search/recent/items', { limit }),
  logRecent: (objectType, objectId, objectName) => api.post('/search/recent/log', { object_type: objectType, object_id: objectId, object_name: objectName }),
};

// AI Services
export const aiService = {
  generate: (type, context, options = {}) => api.post('/ai/generate', { type, context, options }),
  getInsights: (objectType, recordId) => api.get(`/ai/insights/${objectType}/${recordId}`),
  getRecommendations: (objectType, recordId) => api.get(`/ai/recommendations/${objectType}/${recordId}`),
  analyzeSentiment: (text) => api.post('/ai/sentiment', { text }),
  extractEntities: (text) => api.post('/ai/entities', { text }),
  semanticSearch: (query, objectTypes, limit) => api.post('/ai/semantic-search', { query, objectTypes, limit }),
};

// Notification Service
export const notificationsService = {
  list: (options = {}) => api.get('/notifications', options),
  getUnreadCount: () => api.get('/notifications/unread/count'),
  markAsRead: (id) => api.post(`/notifications/${id}/read`),
  markAllAsRead: () => api.post('/notifications/read-all'),
  dismiss: (id) => api.post(`/notifications/${id}/dismiss`),
  getPreferences: () => api.get('/notifications/preferences'),
  updatePreferences: (prefs) => api.patch('/notifications/preferences', prefs),
};

// File Service
export const filesService = {
  upload: async (file, metadata = {}) => {
    const formData = new FormData();
    formData.append('file', file);
    Object.entries(metadata).forEach(([key, value]) => {
      formData.append(key, value);
    });
    
    const response = await fetch(`${API_URL}/files/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${api.token}`,
      },
      body: formData,
    });
    
    return response.json();
  },
  download: (id) => api.get(`/files/${id}/download`),
  delete: (id) => api.delete(`/files/${id}`),
  getByRecord: (objectType, recordId) => api.get('/files', { object_type: objectType, record_id: recordId }),
};

// Admin Services
export const adminService = {
  getOrgSettings: () => api.get('/admin/settings'),
  updateOrgSettings: (settings) => api.patch('/admin/settings', settings),
  getAuditLog: (params = {}) => api.get('/admin/audit-log', params),
  getSystemHealth: () => api.get('/admin/health'),
  clearCache: () => api.post('/admin/cache/clear'),
};

// Integration Services
export const integrationsService = {
  list: () => api.get('/integrations'),
  get: (id) => api.get(`/integrations/${id}`),
  create: (data) => api.post('/integrations', data),
  update: (id, data) => api.patch(`/integrations/${id}`, data),
  delete: (id) => api.delete(`/integrations/${id}`),
  test: (id) => api.post(`/integrations/${id}/test`),
  sync: (id) => api.post(`/integrations/${id}/sync`),
};

// Metadata Services
export const metadataService = {
  getObjects: () => api.get('/metadata/objects'),
  getObject: (name) => api.get(`/metadata/objects/${name}`),
  getFields: (objectName) => api.get(`/metadata/objects/${objectName}/fields`),
  createField: (objectName, field) => api.post(`/metadata/objects/${objectName}/fields`, field),
  getLayouts: (objectName) => api.get(`/metadata/objects/${objectName}/layouts`),
  getPicklistValues: (objectName, fieldName) => api.get(`/metadata/objects/${objectName}/fields/${fieldName}/picklist`),
};

// Analytics Services
export const analyticsService = {
  getMetrics: (params = {}) => api.get('/analytics/metrics', params),
  getKPIs: () => api.get('/analytics/kpis'),
  getCohortAnalysis: (params) => api.get('/analytics/cohort', params),
  getAttribution: (params) => api.get('/analytics/attribution', params),
  getFunnel: (params) => api.get('/analytics/funnel', params),
};

export default api;
