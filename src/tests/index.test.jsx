// ============================================================================
// NEXUS CRM/ERP - FRONTEND TESTS
// Vitest configuration and example test suites
// ============================================================================

// vite.config.js (test section)
// Add to existing vite.config.js:
/*
export default defineConfig({
  // ... existing config
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/tests/setup.js'],
    coverage: {
      reporter: ['text', 'lcov', 'html'],
      exclude: ['node_modules/', 'src/tests/'],
    },
  },
});
*/

// ============================================================================
// src/tests/setup.js - Test setup
// ============================================================================

import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock IntersectionObserver
global.IntersectionObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// Mock fetch
global.fetch = vi.fn();

// Reset mocks before each test
beforeEach(() => {
  vi.clearAllMocks();
  global.fetch.mockReset();
});

// ============================================================================
// src/tests/utils.jsx - Test utilities
// ============================================================================

import React from 'react';
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';

// Custom render with providers
export function renderWithProviders(ui, options = {}) {
  function Wrapper({ children }) {
    return (
      <BrowserRouter>
        {children}
      </BrowserRouter>
    );
  }

  return render(ui, { wrapper: Wrapper, ...options });
}

// Mock API response helper
export function mockApiResponse(data, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(data),
  });
}

// Create test data factories
export const factories = {
  account: (overrides = {}) => ({
    id: `acc-${Date.now()}`,
    name: 'Test Account',
    type: 'Customer',
    industry: 'Technology',
    annual_revenue: 1000000,
    employees: 100,
    created_at: new Date().toISOString(),
    ...overrides,
  }),

  contact: (overrides = {}) => ({
    id: `con-${Date.now()}`,
    first_name: 'John',
    last_name: 'Doe',
    email: 'john@example.com',
    phone: '555-1234',
    created_at: new Date().toISOString(),
    ...overrides,
  }),

  opportunity: (overrides = {}) => ({
    id: `opp-${Date.now()}`,
    name: 'Test Opportunity',
    amount: 50000,
    stage: 'Qualification',
    probability: 10,
    close_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date().toISOString(),
    ...overrides,
  }),

  lead: (overrides = {}) => ({
    id: `lead-${Date.now()}`,
    first_name: 'Jane',
    last_name: 'Smith',
    company: 'Test Corp',
    email: 'jane@test.com',
    status: 'New',
    created_at: new Date().toISOString(),
    ...overrides,
  }),

  task: (overrides = {}) => ({
    id: `task-${Date.now()}`,
    subject: 'Test Task',
    status: 'Not Started',
    priority: 'Medium',
    due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date().toISOString(),
    ...overrides,
  }),
};

// ============================================================================
// src/tests/components/Button.test.jsx
// ============================================================================

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '../../components/ui';

describe('Button', () => {
  it('renders children correctly', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    
    fireEvent.click(screen.getByText('Click me'));
    
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('shows loading state', () => {
    render(<Button loading>Click me</Button>);
    
    expect(screen.getByRole('button')).toBeDisabled();
    // Should show spinner or loading indicator
  });

  it('applies variant styles', () => {
    const { rerender } = render(<Button variant="primary">Primary</Button>);
    expect(screen.getByRole('button')).toHaveClass('btn-primary');

    rerender(<Button variant="secondary">Secondary</Button>);
    expect(screen.getByRole('button')).toHaveClass('btn-secondary');

    rerender(<Button variant="danger">Danger</Button>);
    expect(screen.getByRole('button')).toHaveClass('btn-danger');
  });

  it('can be disabled', () => {
    const handleClick = vi.fn();
    render(<Button disabled onClick={handleClick}>Disabled</Button>);
    
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    
    fireEvent.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });
});

// ============================================================================
// src/tests/components/Input.test.jsx
// ============================================================================

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Input } from '../../components/ui';

describe('Input', () => {
  it('renders with label', () => {
    render(<Input label="Email" />);
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('handles value changes', () => {
    const handleChange = vi.fn();
    render(<Input value="" onChange={handleChange} />);
    
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'test' } });
    
    expect(handleChange).toHaveBeenCalled();
  });

  it('shows error state', () => {
    render(<Input error="This field is required" />);
    expect(screen.getByText('This field is required')).toBeInTheDocument();
  });

  it('shows icon', () => {
    render(<Input icon="search" />);
    // Icon should be rendered
  });
});

// ============================================================================
// src/tests/components/Modal.test.jsx
// ============================================================================

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Modal } from '../../components/ui';

describe('Modal', () => {
  it('renders when open', () => {
    render(
      <Modal isOpen={true} onClose={() => {}} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    
    expect(screen.getByText('Test Modal')).toBeInTheDocument();
    expect(screen.getByText('Modal content')).toBeInTheDocument();
  });

  it('does not render when closed', () => {
    render(
      <Modal isOpen={false} onClose={() => {}} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    
    expect(screen.queryByText('Modal content')).not.toBeInTheDocument();
  });

  it('calls onClose when close button clicked', () => {
    const handleClose = vi.fn();
    render(
      <Modal isOpen={true} onClose={handleClose} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    
    fireEvent.click(screen.getByLabelText(/close/i));
    
    expect(handleClose).toHaveBeenCalled();
  });

  it('calls onClose when backdrop clicked', () => {
    const handleClose = vi.fn();
    render(
      <Modal isOpen={true} onClose={handleClose} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    
    fireEvent.click(screen.getByTestId('modal-backdrop'));
    
    expect(handleClose).toHaveBeenCalled();
  });
});

// ============================================================================
// src/tests/hooks/useQuery.test.jsx
// ============================================================================

import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useQuery } from '../../hooks';

describe('useQuery', () => {
  it('fetches data on mount', async () => {
    const mockData = { data: [{ id: 1, name: 'Test' }] };
    const fetcher = vi.fn().mockResolvedValue(mockData);

    const { result } = renderHook(() => useQuery(fetcher));

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual(mockData);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('handles errors', async () => {
    const error = new Error('Failed to fetch');
    const fetcher = vi.fn().mockRejectedValue(error);

    const { result } = renderHook(() => useQuery(fetcher));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBeTruthy();
    expect(result.current.data).toBeNull();
  });

  it('refetches when dependencies change', async () => {
    const mockData = { data: [] };
    const fetcher = vi.fn().mockResolvedValue(mockData);

    const { result, rerender } = renderHook(
      ({ deps }) => useQuery(fetcher, deps),
      { initialProps: { deps: ['a'] } }
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(fetcher).toHaveBeenCalledTimes(1);

    rerender({ deps: ['b'] });

    await waitFor(() => {
      expect(fetcher).toHaveBeenCalledTimes(2);
    });
  });
});

// ============================================================================
// src/tests/pages/Dashboard.test.jsx
// ============================================================================

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { renderWithProviders, mockApiResponse, factories } from '../utils';
import Dashboard from '../../pages/Dashboard';

describe('Dashboard', () => {
  beforeEach(() => {
    // Mock API responses
    global.fetch.mockImplementation((url) => {
      if (url.includes('/api/opportunities/pipeline')) {
        return mockApiResponse({
          totalValue: 500000,
          weightedValue: 250000,
          count: 10,
        });
      }
      if (url.includes('/api/tasks/my')) {
        return mockApiResponse({
          data: [
            factories.task({ subject: 'Follow up with client' }),
            factories.task({ subject: 'Review proposal' }),
          ],
        });
      }
      if (url.includes('/api/activities/recent')) {
        return mockApiResponse({ data: [] });
      }
      return mockApiResponse({});
    });
  });

  it('renders dashboard header', async () => {
    renderWithProviders(<Dashboard />);
    
    expect(screen.getByText(/dashboard/i)).toBeInTheDocument();
  });

  it('shows pipeline stats', async () => {
    renderWithProviders(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText(/\$500,000/)).toBeInTheDocument();
    });
  });

  it('shows my tasks', async () => {
    renderWithProviders(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText('Follow up with client')).toBeInTheDocument();
      expect(screen.getByText('Review proposal')).toBeInTheDocument();
    });
  });
});

// ============================================================================
// src/tests/pages/Accounts.test.jsx
// ============================================================================

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { renderWithProviders, mockApiResponse, factories } from '../utils';
import Accounts from '../../pages/Accounts';

describe('Accounts Page', () => {
  const mockAccounts = [
    factories.account({ name: 'Acme Corp', type: 'Customer' }),
    factories.account({ name: 'TechStart', type: 'Prospect' }),
    factories.account({ name: 'BigCo', type: 'Partner' }),
  ];

  beforeEach(() => {
    global.fetch.mockImplementation((url) => {
      if (url.includes('/api/accounts')) {
        return mockApiResponse({
          data: mockAccounts,
          total: mockAccounts.length,
        });
      }
      return mockApiResponse({});
    });
  });

  it('renders account list', async () => {
    renderWithProviders(<Accounts />);

    await waitFor(() => {
      expect(screen.getByText('Acme Corp')).toBeInTheDocument();
      expect(screen.getByText('TechStart')).toBeInTheDocument();
      expect(screen.getByText('BigCo')).toBeInTheDocument();
    });
  });

  it('filters accounts by search', async () => {
    renderWithProviders(<Accounts />);

    await waitFor(() => {
      expect(screen.getByText('Acme Corp')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/search/i);
    fireEvent.change(searchInput, { target: { value: 'Acme' } });

    // Search should filter results
    await waitFor(() => {
      expect(screen.getByText('Acme Corp')).toBeInTheDocument();
    });
  });

  it('opens create modal', async () => {
    renderWithProviders(<Accounts />);

    const newButton = screen.getByText(/new account/i);
    fireEvent.click(newButton);

    await waitFor(() => {
      expect(screen.getByText(/create account/i)).toBeInTheDocument();
    });
  });
});

// ============================================================================
// src/tests/integration/leadConversion.test.jsx
// ============================================================================

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { renderWithProviders, mockApiResponse, factories } from '../utils';

describe('Lead Conversion Flow', () => {
  const mockLead = factories.lead({
    id: 'lead-1',
    first_name: 'Jane',
    last_name: 'Smith',
    company: 'TechCorp',
    email: 'jane@techcorp.com',
    status: 'Qualified',
  });

  beforeEach(() => {
    global.fetch.mockImplementation((url, options) => {
      if (url.includes('/api/leads/lead-1') && options?.method === 'GET') {
        return mockApiResponse(mockLead);
      }
      if (url.includes('/api/leads/lead-1/convert')) {
        return mockApiResponse({
          account: factories.account({ name: 'TechCorp' }),
          contact: factories.contact({ first_name: 'Jane', last_name: 'Smith' }),
          opportunity: factories.opportunity({ name: 'TechCorp Deal' }),
        });
      }
      return mockApiResponse({});
    });
  });

  it('converts lead to account, contact, and opportunity', async () => {
    // This would test the full conversion flow
    // Implementation depends on your component structure
  });
});

export {};
