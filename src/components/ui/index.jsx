// ============================================================================
// NEXUS CRM/ERP - CORE UI COMPONENTS
// Reusable components for the entire application
// ============================================================================

import React, { useState, useRef, useEffect, forwardRef } from 'react';
import { useClickOutside, useKeyboardShortcut } from '../../hooks';

// ============================================================================
// ICONS
// ============================================================================

export const Icon = ({ name, size = 18, className = '' }) => {
  const icons = {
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
    x: <><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></>,
    chevronDown: <polyline points="6 9 12 15 18 9"/>,
    chevronUp: <polyline points="18 15 12 9 6 15"/>,
    chevronLeft: <polyline points="15 18 9 12 15 6"/>,
    chevronRight: <polyline points="9 18 15 12 9 6"/>,
    edit: <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></>,
    trash: <><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></>,
    eye: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>,
    eyeOff: <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" x2="23" y1="1" y2="23"/></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></>,
    upload: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></>,
    filter: <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>,
    moreVertical: <><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></>,
    loader: <><line x1="12" x2="12" y1="2" y2="6"/><line x1="12" x2="12" y1="18" y2="22"/><line x1="4.93" x2="7.76" y1="4.93" y2="7.76"/><line x1="16.24" x2="19.07" y1="16.24" y2="19.07"/><line x1="2" x2="6" y1="12" y2="12"/><line x1="18" x2="22" y1="12" y2="12"/><line x1="4.93" x2="7.76" y1="19.07" y2="16.24"/><line x1="16.24" x2="19.07" y1="7.76" y2="4.93"/></>,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {icons[name] || icons.home}
    </svg>
  );
};

// ============================================================================
// BUTTON
// ============================================================================

export const Button = forwardRef(({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  iconRight,
  className = '',
  ...props
}, ref) => {
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    ghost: 'btn-ghost',
    danger: 'btn-danger',
  };
  
  const sizes = {
    sm: 'btn-sm',
    md: '',
    lg: 'btn-lg',
  };
  
  return (
    <button
      ref={ref}
      className={`btn ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <span className="spinner" />}
      {!loading && icon && <Icon name={icon} size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16} />}
      {children}
      {!loading && iconRight && <Icon name={iconRight} size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16} />}
    </button>
  );
});

// ============================================================================
// MODAL
// ============================================================================

export const Modal = ({ isOpen, onClose, title, children, footer, size = 'md' }) => {
  const modalRef = useRef();
  
  useClickOutside(modalRef, onClose);
  useKeyboardShortcut('Escape', onClose);
  
  if (!isOpen) return null;
  
  const sizes = {
    sm: '400px',
    md: '500px',
    lg: '700px',
    xl: '900px',
    full: '95vw',
  };
  
  return (
    <div className="modal-overlay">
      <div ref={modalRef} className="modal" style={{ maxWidth: sizes[size] }}>
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button className="icon-btn" onClick={onClose}>
            <Icon name="x" />
          </button>
        </div>
        <div className="modal-body">
          {children}
        </div>
        {footer && (
          <div className="modal-footer">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// TABLE
// ============================================================================

export const Table = ({
  columns,
  data,
  loading,
  selectable,
  selectedIds = [],
  onSelectionChange,
  onRowClick,
  emptyMessage = 'No data found',
  sortColumn,
  sortDirection,
  onSort,
}) => {
  const handleSelectAll = () => {
    if (selectedIds.length === data.length) {
      onSelectionChange?.([]);
    } else {
      onSelectionChange?.(data.map(row => row.id));
    }
  };
  
  const handleSelectRow = (id) => {
    if (selectedIds.includes(id)) {
      onSelectionChange?.(selectedIds.filter(i => i !== id));
    } else {
      onSelectionChange?.([...selectedIds, id]);
    }
  };
  
  return (
    <div className="table-container">
      <table className="data-table">
        <thead>
          <tr>
            {selectable && (
              <th style={{ width: 40 }}>
                <input
                  type="checkbox"
                  checked={data.length > 0 && selectedIds.length === data.length}
                  onChange={handleSelectAll}
                />
              </th>
            )}
            {columns.map((col, i) => (
              <th
                key={i}
                onClick={() => col.sortable && onSort?.(col.key)}
                style={{ cursor: col.sortable ? 'pointer' : 'default', ...col.headerStyle }}
              >
                {col.label}
                {col.sortable && sortColumn === col.key && (
                  <Icon name={sortDirection === 'asc' ? 'chevronUp' : 'chevronDown'} size={14} />
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length + (selectable ? 1 : 0)} style={{ textAlign: 'center', padding: '2rem' }}>
                <span className="spinner" />
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (selectable ? 1 : 0)} style={{ textAlign: 'center', padding: '2rem' }}>
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => (
              <tr
                key={row.id || rowIndex}
                onClick={() => onRowClick?.(row)}
                style={{ cursor: onRowClick ? 'pointer' : 'default' }}
              >
                {selectable && (
                  <td onClick={e => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(row.id)}
                      onChange={() => handleSelectRow(row.id)}
                    />
                  </td>
                )}
                {columns.map((col, colIndex) => (
                  <td key={colIndex} style={col.cellStyle}>
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

// ============================================================================
// PAGINATION
// ============================================================================

export const Pagination = ({ page, totalPages, onPageChange, limit, onLimitChange }) => {
  const pages = [];
  const maxVisible = 5;
  
  let start = Math.max(1, page - Math.floor(maxVisible / 2));
  let end = Math.min(totalPages, start + maxVisible - 1);
  
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }
  
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }
  
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Show</span>
        <select
          value={limit}
          onChange={(e) => onLimitChange?.(Number(e.target.value))}
          className="form-select"
          style={{ width: 'auto' }}
        >
          <option value={10}>10</option>
          <option value={25}>25</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
        </select>
        <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>per page</span>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
        >
          <Icon name="chevronLeft" size={16} />
        </Button>
        
        {start > 1 && (
          <>
            <Button variant="ghost" size="sm" onClick={() => onPageChange(1)}>1</Button>
            {start > 2 && <span>...</span>}
          </>
        )}
        
        {pages.map(p => (
          <Button
            key={p}
            variant={p === page ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => onPageChange(p)}
          >
            {p}
          </Button>
        ))}
        
        {end < totalPages && (
          <>
            {end < totalPages - 1 && <span>...</span>}
            <Button variant="ghost" size="sm" onClick={() => onPageChange(totalPages)}>{totalPages}</Button>
          </>
        )}
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
        >
          <Icon name="chevronRight" size={16} />
        </Button>
      </div>
    </div>
  );
};

// ============================================================================
// FORM COMPONENTS
// ============================================================================

export const Input = forwardRef(({ label, error, helper, icon, ...props }, ref) => (
  <div className="form-group">
    {label && <label className="form-label">{label}</label>}
    <div style={{ position: 'relative' }}>
      {icon && (
        <span style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
          <Icon name={icon} size={16} />
        </span>
      )}
      <input
        ref={ref}
        className="form-input"
        style={icon ? { paddingLeft: '2.5rem' } : {}}
        {...props}
      />
    </div>
    {error && <span style={{ color: 'var(--danger)', fontSize: '0.75rem' }}>{error}</span>}
    {helper && !error && <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{helper}</span>}
  </div>
));

export const Select = forwardRef(({ label, error, options, placeholder, ...props }, ref) => (
  <div className="form-group">
    {label && <label className="form-label">{label}</label>}
    <select ref={ref} className="form-select" {...props}>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((opt, i) => (
        <option key={i} value={typeof opt === 'object' ? opt.value : opt}>
          {typeof opt === 'object' ? opt.label : opt}
        </option>
      ))}
    </select>
    {error && <span style={{ color: 'var(--danger)', fontSize: '0.75rem' }}>{error}</span>}
  </div>
));

export const Textarea = forwardRef(({ label, error, ...props }, ref) => (
  <div className="form-group">
    {label && <label className="form-label">{label}</label>}
    <textarea ref={ref} className="form-textarea" {...props} />
    {error && <span style={{ color: 'var(--danger)', fontSize: '0.75rem' }}>{error}</span>}
  </div>
));

export const Checkbox = forwardRef(({ label, ...props }, ref) => (
  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
    <input ref={ref} type="checkbox" {...props} />
    <span style={{ fontSize: '0.875rem' }}>{label}</span>
  </label>
));

// ============================================================================
// BADGE
// ============================================================================

export const Badge = ({ children, variant = 'gray', dot }) => (
  <span className={`badge badge-${variant}`}>
    {dot && <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor' }} />}
    {children}
  </span>
);

// ============================================================================
// AVATAR
// ============================================================================

export const Avatar = ({ name, src, size = 'md', className = '' }) => {
  const sizes = { sm: 28, md: 36, lg: 48, xl: 64 };
  const px = sizes[size] || sizes.md;
  
  const getInitials = (n) => n?.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase() || '?';
  
  const getColor = (n) => {
    const colors = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'];
    const index = n?.charCodeAt(0) % colors.length || 0;
    return colors[index];
  };
  
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        style={{ width: px, height: px, borderRadius: '50%', objectFit: 'cover' }}
        className={className}
      />
    );
  }
  
  return (
    <div
      className={`avatar avatar-${size} ${className}`}
      style={{ background: getColor(name), width: px, height: px }}
    >
      {getInitials(name)}
    </div>
  );
};

// ============================================================================
// DROPDOWN
// ============================================================================

export const Dropdown = ({ trigger, children, align = 'right' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef();
  
  useClickOutside(ref, () => setIsOpen(false));
  
  return (
    <div ref={ref} className="dropdown" style={{ position: 'relative' }}>
      <div onClick={() => setIsOpen(!isOpen)}>
        {trigger}
      </div>
      {isOpen && (
        <div className="dropdown-menu" style={{ [align]: 0 }}>
          {children}
        </div>
      )}
    </div>
  );
};

export const DropdownItem = ({ children, icon, onClick, danger }) => (
  <div
    className="dropdown-item"
    onClick={onClick}
    style={danger ? { color: 'var(--danger)' } : {}}
  >
    {icon && <Icon name={icon} size={16} />}
    {children}
  </div>
);

// ============================================================================
// TABS
// ============================================================================

export const Tabs = ({ tabs, activeTab, onChange }) => (
  <div className="tabs">
    {tabs.map((tab, i) => (
      <div
        key={i}
        className={`tab ${activeTab === (tab.key || i) ? 'active' : ''}`}
        onClick={() => onChange(tab.key || i)}
      >
        {tab.icon && <Icon name={tab.icon} size={16} />}
        {tab.label}
        {tab.count !== undefined && <Badge variant="gray">{tab.count}</Badge>}
      </div>
    ))}
  </div>
);

// ============================================================================
// LOADING & EMPTY STATES
// ============================================================================

export const Spinner = ({ size = 20 }) => (
  <div className="spinner" style={{ width: size, height: size }} />
);

export const EmptyState = ({ icon = 'search', title, description, action }) => (
  <div className="empty-state">
    <Icon name={icon} size={48} />
    <h3>{title}</h3>
    {description && <p>{description}</p>}
    {action}
  </div>
);

// ============================================================================
// TOAST CONTAINER
// ============================================================================

export const ToastContainer = ({ toasts, removeToast }) => (
  <div className="toast-container">
    {toasts.map(toast => (
      <div key={toast.id} className={`toast ${toast.type}`}>
        <span>{toast.message}</span>
        <button className="icon-btn" onClick={() => removeToast(toast.id)}>
          <Icon name="x" size={14} />
        </button>
      </div>
    ))}
  </div>
);

// ============================================================================
// CARD COMPONENTS
// ============================================================================

export const Card = ({ children, className = '', ...props }) => (
  <div className={`card ${className}`} {...props}>
    {children}
  </div>
);

export const CardHeader = ({ title, action, children }) => (
  <div className="card-header">
    {title && <h3 className="card-title">{title}</h3>}
    {children}
    {action}
  </div>
);

export const CardBody = ({ children, className = '' }) => (
  <div className={`card-body ${className}`}>
    {children}
  </div>
);

// ============================================================================
// STAT CARD
// ============================================================================

export const StatCard = ({ label, value, change, changeType, icon, iconColor = 'primary' }) => (
  <div className="stat-card">
    <div className={`stat-icon ${iconColor}`}>
      <Icon name={icon} />
    </div>
    <div className="stat-content">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {change !== undefined && (
        <div className={`stat-change ${changeType}`}>
          <Icon name={changeType === 'positive' ? 'trendingUp' : 'trendingDown'} size={12} />
          {change}
        </div>
      )}
    </div>
  </div>
);

export default {
  Icon, Button, Modal, Table, Pagination, Input, Select, Textarea, Checkbox,
  Badge, Avatar, Dropdown, DropdownItem, Tabs, Spinner, EmptyState, ToastContainer,
  Card, CardHeader, CardBody, StatCard,
};
