// ============================================================================
// NEXUS CRM/ERP - GLOBAL SEARCH
// Advanced search with filters, suggestions, and recent searches
// ============================================================================

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useQuery } from '../hooks';
import { searchService } from '../services/api';
import { 
  Icon, Button, Badge, Avatar, Spinner, Input
} from './ui';

// ============================================================================
// GLOBAL SEARCH BAR (for topbar)
// ============================================================================

export const GlobalSearchBar = ({ onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  // Keyboard shortcut to open search
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(true);
        setTimeout(() => inputRef.current?.focus(), 100);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
        setQuery('');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  // Search results
  const { data: results, loading } = useQuery(
    () => query.length >= 2 ? searchService.global(query) : null,
    [query],
    { debounce: 300 }
  );

  // Recent searches (mock)
  const recentSearches = [
    { type: 'Account', name: 'Acme Corporation', id: '1' },
    { type: 'Contact', name: 'John Smith', id: '2' },
    { type: 'Opportunity', name: 'Enterprise Deal', id: '3' },
  ];

  // Quick filters
  const quickFilters = [
    { type: 'Account', icon: 'building', color: '#6366f1' },
    { type: 'Contact', icon: 'users', color: '#10b981' },
    { type: 'Lead', icon: 'target', color: '#f59e0b' },
    { type: 'Opportunity', icon: 'briefcase', color: '#8b5cf6' },
    { type: 'Case', icon: 'headphones', color: '#ef4444' },
  ];

  const handleSelect = (item) => {
    onNavigate?.(item.type, item.id);
    setIsOpen(false);
    setQuery('');
  };

  const handleKeyDown = (e) => {
    const items = results?.data || [];
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(i => Math.min(i + 1, items.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && items[selectedIndex]) {
      handleSelect(items[selectedIndex]);
    }
  };

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      {/* Search Trigger */}
      <div
        onClick={() => setIsOpen(true)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.5rem 1rem',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-lg)',
          cursor: 'pointer',
          minWidth: 250,
        }}
      >
        <Icon name="search" size={16} style={{ color: 'var(--text-muted)' }} />
        <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem', flex: 1 }}>
          Search...
        </span>
        <kbd style={{
          padding: '0.125rem 0.375rem',
          background: 'var(--bg-tertiary)',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.6875rem',
          color: 'var(--text-muted)',
        }}>
          ⌘K
        </kbd>
      </div>

      {/* Search Modal */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 99,
          }} />

          {/* Search Panel */}
          <div style={{
            position: 'fixed',
            top: '15%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 600,
            maxHeight: '70vh',
            background: 'var(--bg-primary)',
            borderRadius: 'var(--radius-xl)',
            boxShadow: 'var(--shadow-xl)',
            zIndex: 100,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}>
            {/* Search Input */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              padding: '1rem',
              borderBottom: '1px solid var(--border-color)',
            }}>
              <Icon name="search" size={20} style={{ color: 'var(--text-muted)', marginRight: '0.75rem' }} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
                onKeyDown={handleKeyDown}
                placeholder="Search accounts, contacts, opportunities..."
                autoFocus
                style={{
                  flex: 1,
                  border: 'none',
                  outline: 'none',
                  fontSize: '1rem',
                  background: 'transparent',
                }}
              />
              {query && (
                <Button variant="ghost" size="sm" onClick={() => setQuery('')}>
                  <Icon name="x" size={16} />
                </Button>
              )}
            </div>

            {/* Quick Filters */}
            {!query && (
              <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {quickFilters.map(filter => (
                    <Button
                      key={filter.type}
                      variant="secondary"
                      size="sm"
                      onClick={() => setQuery(`type:${filter.type.toLowerCase()} `)}
                    >
                      <Icon name={filter.icon} size={14} style={{ color: filter.color }} />
                      {filter.type}s
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Results */}
            <div style={{ flex: 1, overflow: 'auto' }}>
              {loading ? (
                <div style={{ padding: '2rem', textAlign: 'center' }}>
                  <Spinner />
                </div>
              ) : query.length >= 2 ? (
                <SearchResults
                  results={results?.data || getMockResults(query)}
                  selectedIndex={selectedIndex}
                  onSelect={handleSelect}
                  query={query}
                />
              ) : (
                <RecentSearches
                  searches={recentSearches}
                  onSelect={handleSelect}
                />
              )}
            </div>

            {/* Footer */}
            <div style={{
              padding: '0.75rem 1rem',
              borderTop: '1px solid var(--border-color)',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
            }}>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <span><kbd>↑↓</kbd> Navigate</span>
                <span><kbd>↵</kbd> Select</span>
                <span><kbd>esc</kbd> Close</span>
              </div>
              <span>Powered by Nexus Search</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// ============================================================================
// SEARCH RESULTS
// ============================================================================

const SearchResults = ({ results, selectedIndex, onSelect, query }) => {
  // Group results by type
  const grouped = results.reduce((acc, item) => {
    const type = item.type || 'Other';
    if (!acc[type]) acc[type] = [];
    acc[type].push(item);
    return acc;
  }, {});

  if (results.length === 0) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        <Icon name="search" size={32} style={{ opacity: 0.3, marginBottom: '0.5rem' }} />
        <p>No results found for "{query}"</p>
        <p style={{ fontSize: '0.75rem' }}>Try different keywords or filters</p>
      </div>
    );
  }

  let globalIndex = 0;

  return (
    <div>
      {Object.entries(grouped).map(([type, items]) => (
        <div key={type}>
          <div style={{
            padding: '0.5rem 1rem',
            fontSize: '0.6875rem',
            fontWeight: 600,
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            background: 'var(--bg-secondary)',
          }}>
            {type}s ({items.length})
          </div>
          {items.map((item) => {
            const index = globalIndex++;
            return (
              <SearchResultItem
                key={item.id}
                item={item}
                isSelected={index === selectedIndex}
                onClick={() => onSelect(item)}
                query={query}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
};

// ============================================================================
// SEARCH RESULT ITEM
// ============================================================================

const SearchResultItem = ({ item, isSelected, onClick, query }) => {
  const { icon, color } = getTypeStyle(item.type);

  // Highlight matching text
  const highlightMatch = (text) => {
    if (!text || !query) return text;
    const regex = new RegExp(`(${query})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, i) =>
      regex.test(part) ? (
        <mark key={i} style={{ background: 'var(--warning)', padding: '0 0.125rem', borderRadius: 2 }}>
          {part}
        </mark>
      ) : part
    );
  };

  return (
    <div
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.75rem 1rem',
        cursor: 'pointer',
        background: isSelected ? 'var(--primary-light)' : 'transparent',
        borderLeft: isSelected ? '3px solid var(--primary)' : '3px solid transparent',
      }}
    >
      <div style={{
        width: 36,
        height: 36,
        borderRadius: 'var(--radius-md)',
        background: `${color}20`,
        color: color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <Icon name={icon} size={18} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 500, marginBottom: '0.125rem' }}>
          {highlightMatch(item.name || item.subject || item.title)}
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {item.subtitle || item.email || item.account_name || ''}
        </div>
      </div>
      <Badge variant="gray" style={{ fontSize: '0.6875rem' }}>{item.type}</Badge>
    </div>
  );
};

// ============================================================================
// RECENT SEARCHES
// ============================================================================

const RecentSearches = ({ searches, onSelect }) => {
  return (
    <div>
      <div style={{
        padding: '0.5rem 1rem',
        fontSize: '0.6875rem',
        fontWeight: 600,
        color: 'var(--text-muted)',
        textTransform: 'uppercase',
        background: 'var(--bg-secondary)',
      }}>
        Recent Searches
      </div>
      {searches.map((item, i) => {
        const { icon, color } = getTypeStyle(item.type);
        return (
          <div
            key={i}
            onClick={() => onSelect(item)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.75rem 1rem',
              cursor: 'pointer',
            }}
          >
            <Icon name="clock" size={16} style={{ color: 'var(--text-muted)' }} />
            <div style={{ flex: 1 }}>
              <span style={{ fontWeight: 500 }}>{item.name}</span>
            </div>
            <Badge variant="gray" style={{ fontSize: '0.6875rem' }}>{item.type}</Badge>
          </div>
        );
      })}

      {/* Search Tips */}
      <div style={{
        padding: '1rem',
        borderTop: '1px solid var(--border-color)',
        marginTop: '0.5rem',
      }}>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
          Search Tips
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8125rem' }}>
          <div>
            <code style={{ background: 'var(--bg-secondary)', padding: '0.125rem 0.375rem', borderRadius: 4 }}>
              type:account
            </code>
            {' '}Filter by record type
          </div>
          <div>
            <code style={{ background: 'var(--bg-secondary)', padding: '0.125rem 0.375rem', borderRadius: 4 }}>
              owner:me
            </code>
            {' '}Records you own
          </div>
          <div>
            <code style={{ background: 'var(--bg-secondary)', padding: '0.125rem 0.375rem', borderRadius: 4 }}>
              created:today
            </code>
            {' '}Recently created
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// ADVANCED SEARCH PAGE
// ============================================================================

export const AdvancedSearchPage = () => {
  const [filters, setFilters] = useState({
    query: '',
    objectTypes: [],
    owner: '',
    dateRange: '',
    customFilters: [],
  });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const objectTypes = [
    { value: 'Account', label: 'Accounts' },
    { value: 'Contact', label: 'Contacts' },
    { value: 'Lead', label: 'Leads' },
    { value: 'Opportunity', label: 'Opportunities' },
    { value: 'Case', label: 'Cases' },
    { value: 'Task', label: 'Tasks' },
  ];

  const dateRanges = [
    { value: '', label: 'Any time' },
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This week' },
    { value: 'month', label: 'This month' },
    { value: 'quarter', label: 'This quarter' },
    { value: 'year', label: 'This year' },
  ];

  const handleSearch = async () => {
    setLoading(true);
    try {
      // Mock search
      await new Promise(resolve => setTimeout(resolve, 500));
      setResults(getMockResults(filters.query));
    } finally {
      setLoading(false);
    }
  };

  const toggleObjectType = (type) => {
    setFilters(prev => ({
      ...prev,
      objectTypes: prev.objectTypes.includes(type)
        ? prev.objectTypes.filter(t => t !== type)
        : [...prev.objectTypes, type]
    }));
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1><Icon name="search" /> Advanced Search</h1>
          <p>Find records across all objects with powerful filters</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1.5rem' }}>
        {/* Filters Sidebar */}
        <div style={{ width: 280, flexShrink: 0 }}>
          <div style={{
            background: 'var(--bg-primary)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-lg)',
            padding: '1rem',
          }}>
            <h3 style={{ marginBottom: '1rem' }}>Filters</h3>

            {/* Search Query */}
            <div style={{ marginBottom: '1.5rem' }}>
              <Input
                label="Search"
                icon="search"
                placeholder="Keywords..."
                value={filters.query}
                onChange={(e) => setFilters({ ...filters, query: e.target.value })}
              />
            </div>

            {/* Object Types */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, fontSize: '0.875rem' }}>
                Object Types
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {objectTypes.map(type => (
                  <label key={type.value} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={filters.objectTypes.includes(type.value)}
                      onChange={() => toggleObjectType(type.value)}
                    />
                    <span style={{ fontSize: '0.875rem' }}>{type.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Date Range */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, fontSize: '0.875rem' }}>
                Date Range
              </label>
              <select
                value={filters.dateRange}
                onChange={(e) => setFilters({ ...filters, dateRange: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                }}
              >
                {dateRanges.map(range => (
                  <option key={range.value} value={range.value}>{range.label}</option>
                ))}
              </select>
            </div>

            {/* Owner */}
            <div style={{ marginBottom: '1.5rem' }}>
              <Input
                label="Owner"
                placeholder="Search owner..."
                value={filters.owner}
                onChange={(e) => setFilters({ ...filters, owner: e.target.value })}
              />
            </div>

            <Button onClick={handleSearch} style={{ width: '100%' }}>
              <Icon name="search" size={14} /> Search
            </Button>
          </div>
        </div>

        {/* Results */}
        <div style={{ flex: 1 }}>
          <div style={{
            background: 'var(--bg-primary)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-lg)',
            minHeight: 400,
          }}>
            {loading ? (
              <div style={{ padding: '3rem', textAlign: 'center' }}>
                <Spinner />
              </div>
            ) : results.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <Icon name="search" size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                <p>Enter search criteria and click Search</p>
              </div>
            ) : (
              <div>
                <div style={{ 
                  padding: '1rem', 
                  borderBottom: '1px solid var(--border-color)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                  <span style={{ fontWeight: 500 }}>{results.length} results</span>
                  <Button variant="secondary" size="sm">
                    <Icon name="download" size={14} /> Export
                  </Button>
                </div>
                {results.map((item, i) => (
                  <SearchResultItem
                    key={i}
                    item={item}
                    isSelected={false}
                    onClick={() => {}}
                    query={filters.query}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// HELPERS
// ============================================================================

function getTypeStyle(type) {
  const styles = {
    Account: { icon: 'building', color: '#6366f1' },
    Contact: { icon: 'users', color: '#10b981' },
    Lead: { icon: 'target', color: '#f59e0b' },
    Opportunity: { icon: 'briefcase', color: '#8b5cf6' },
    Case: { icon: 'headphones', color: '#ef4444' },
    Task: { icon: 'check', color: '#3b82f6' },
    Campaign: { icon: 'megaphone', color: '#ec4899' },
    Product: { icon: 'package', color: '#14b8a6' },
  };
  return styles[type] || { icon: 'file', color: '#6b7280' };
}

function getMockResults(query) {
  if (!query) return [];
  
  return [
    { id: '1', type: 'Account', name: 'Acme Corporation', subtitle: 'Technology • Customer' },
    { id: '2', type: 'Contact', name: 'John Smith', subtitle: 'CEO at Acme Corporation', email: 'john@acme.com' },
    { id: '3', type: 'Opportunity', name: 'Enterprise Deal - Acme', subtitle: '$150,000 • Negotiation' },
    { id: '4', type: 'Lead', name: 'Sarah Johnson', subtitle: 'TechStart Inc • New' },
    { id: '5', type: 'Case', name: 'Login Issue - Acme', subject: 'Cannot access dashboard', subtitle: 'High Priority' },
  ].filter(item => 
    item.name.toLowerCase().includes(query.toLowerCase()) ||
    item.subtitle?.toLowerCase().includes(query.toLowerCase())
  );
}

export default GlobalSearchBar;
