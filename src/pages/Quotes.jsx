// ============================================================================
// NEXUS CRM/ERP - QUOTES PAGE
// Quote management with line items and PDF generation
// ============================================================================

import React, { useState } from 'react';
import { useQuery, useModal, useToast, useMutation } from '../hooks';
import { quotesService, opportunitiesService, productsService } from '../services/api';
import { 
  Icon, Button, Card, CardHeader, CardBody, Badge, Avatar,
  Spinner, EmptyState, Modal, Input, Select, Textarea, Tabs
} from '../components/ui';

const QuotesPage = () => {
  const toast = useToast();
  const [selectedQuote, setSelectedQuote] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const createModal = useModal();

  const { data, loading, refetch } = useQuery(() => quotesService.list({ limit: 50 }), []);
  const quotes = data?.data || [];

  // Filter quotes
  const filteredQuotes = quotes.filter(q => {
    if (activeTab === 'all') return true;
    return q.status?.toLowerCase() === activeTab;
  });

  const statusCounts = {
    draft: quotes.filter(q => q.status === 'Draft').length,
    pending: quotes.filter(q => q.status === 'Pending Approval' || q.status === 'In Review').length,
    approved: quotes.filter(q => q.status === 'Approved').length,
    sent: quotes.filter(q => q.status === 'Sent').length,
    accepted: quotes.filter(q => q.status === 'Accepted').length,
    rejected: quotes.filter(q => q.status === 'Rejected').length,
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1><Icon name="fileText" /> Quotes</h1>
          <p>Create and manage sales quotes</p>
        </div>
        <Button onClick={() => createModal.open()}>
          <Icon name="plus" /> New Quote
        </Button>
      </div>

      {/* Tabs */}
      <Tabs
        tabs={[
          { key: 'all', label: 'All Quotes', count: quotes.length },
          { key: 'draft', label: 'Draft', count: statusCounts.draft },
          { key: 'pending', label: 'Pending', count: statusCounts.pending },
          { key: 'approved', label: 'Approved', count: statusCounts.approved },
          { key: 'sent', label: 'Sent', count: statusCounts.sent },
          { key: 'accepted', label: 'Accepted', count: statusCounts.accepted },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
          <Spinner />
        </div>
      ) : filteredQuotes.length === 0 ? (
        <EmptyState
          icon="fileText"
          title="No quotes found"
          description="Create your first quote"
          action={
            <Button onClick={() => createModal.open()}>
              <Icon name="plus" /> Create Quote
            </Button>
          }
        />
      ) : (
        <Card style={{ marginTop: '1rem' }}>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Quote #</th>
                  <th>Name</th>
                  <th>Opportunity</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Valid Until</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredQuotes.map((quote) => (
                  <tr 
                    key={quote.id} 
                    onClick={() => setSelectedQuote(quote)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td style={{ fontFamily: 'monospace', fontWeight: 500 }}>{quote.quote_number}</td>
                    <td>{quote.name}</td>
                    <td>{quote.opportunity?.name || '—'}</td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(quote.total_amount)}</td>
                    <td>
                      <Badge variant={getStatusVariant(quote.status)}>
                        {quote.status}
                      </Badge>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>
                      {quote.valid_until ? new Date(quote.valid_until).toLocaleDateString() : '—'}
                    </td>
                    <td onClick={e => e.stopPropagation()}>
                      <div style={{ display: 'flex', gap: '0.25rem' }}>
                        <Button variant="ghost" size="sm" title="Download PDF">
                          <Icon name="download" size={14} />
                        </Button>
                        <Button variant="ghost" size="sm" title="Send">
                          <Icon name="send" size={14} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Quote Detail Modal */}
      <Modal
        isOpen={!!selectedQuote}
        onClose={() => setSelectedQuote(null)}
        title={`Quote ${selectedQuote?.quote_number}`}
        size="xl"
      >
        {selectedQuote && (
          <QuoteDetail
            quote={selectedQuote}
            onClose={() => setSelectedQuote(null)}
            onUpdate={() => {
              refetch();
              setSelectedQuote(null);
            }}
          />
        )}
      </Modal>

      {/* Create Quote Modal */}
      <Modal
        isOpen={createModal.isOpen}
        onClose={createModal.close}
        title="New Quote"
        size="xl"
      >
        <QuoteForm
          onSave={async (data) => {
            await quotesService.create(data);
            toast.success('Quote created');
            createModal.close();
            refetch();
          }}
          onCancel={createModal.close}
        />
      </Modal>
    </div>
  );
};

// ============================================================================
// QUOTE DETAIL
// ============================================================================

const QuoteDetail = ({ quote, onClose, onUpdate }) => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('details');

  // Mock line items
  const lineItems = quote.line_items || [
    { id: 1, product: 'Enterprise License', quantity: 10, unit_price: 1000, total: 10000 },
    { id: 2, product: 'Implementation Services', quantity: 40, unit_price: 200, total: 8000 },
    { id: 3, product: 'Annual Support', quantity: 1, unit_price: 5000, total: 5000 },
  ];

  const subtotal = lineItems.reduce((sum, item) => sum + item.total, 0);
  const discount = quote.discount_amount || 0;
  const tax = quote.tax_amount || subtotal * 0.1;
  const total = subtotal - discount + tax;

  const sendQuote = useMutation(
    () => quotesService.send(quote.id),
    {
      onSuccess: () => {
        toast.success('Quote sent to customer');
        onUpdate();
      }
    }
  );

  const approveQuote = useMutation(
    () => quotesService.approve(quote.id),
    {
      onSuccess: () => {
        toast.success('Quote approved');
        onUpdate();
      }
    }
  );

  return (
    <div>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'flex-start',
        marginBottom: '1.5rem',
        paddingBottom: '1rem',
        borderBottom: '1px solid var(--border-color)',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <h2 style={{ margin: 0 }}>{quote.name}</h2>
            <Badge variant={getStatusVariant(quote.status)}>{quote.status}</Badge>
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Quote #{quote.quote_number} • Valid until {new Date(quote.valid_until || Date.now()).toLocaleDateString()}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total Amount</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>
            {formatCurrency(total)}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        tabs={[
          { key: 'details', label: 'Line Items' },
          { key: 'info', label: 'Quote Info' },
          { key: 'activity', label: 'Activity' },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      <div style={{ marginTop: '1rem' }}>
        {activeTab === 'details' && (
          <>
            {/* Line Items Table */}
            <div className="table-container" style={{ marginBottom: '1rem' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th style={{ textAlign: 'right' }}>Quantity</th>
                    <th style={{ textAlign: 'right' }}>Unit Price</th>
                    <th style={{ textAlign: 'right' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {lineItems.map((item) => (
                    <tr key={item.id}>
                      <td style={{ fontWeight: 500 }}>{item.product}</td>
                      <td style={{ textAlign: 'right' }}>{item.quantity}</td>
                      <td style={{ textAlign: 'right' }}>{formatCurrency(item.unit_price)}</td>
                      <td style={{ textAlign: 'right', fontWeight: 500 }}>{formatCurrency(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div style={{ 
              display: 'flex', 
              justifyContent: 'flex-end',
              background: 'var(--bg-secondary)',
              padding: '1rem',
              borderRadius: 'var(--radius-lg)',
            }}>
              <div style={{ width: 250 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span>Subtotal:</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', color: 'var(--success)' }}>
                  <span>Discount:</span>
                  <span>-{formatCurrency(discount)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span>Tax (10%):</span>
                  <span>{formatCurrency(tax)}</span>
                </div>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  fontWeight: 700,
                  fontSize: '1.125rem',
                  paddingTop: '0.5rem',
                  borderTop: '1px solid var(--border-color)',
                }}>
                  <span>Total:</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'info' && (
          <div className="grid-2" style={{ gap: '1.5rem' }}>
            <div>
              <h4 style={{ marginBottom: '1rem' }}>Quote Information</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Opportunity</label>
                  <div>{quote.opportunity?.name || '—'}</div>
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Account</label>
                  <div>{quote.account?.name || '—'}</div>
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Contact</label>
                  <div>{quote.contact?.name || '—'}</div>
                </div>
              </div>
            </div>
            <div>
              <h4 style={{ marginBottom: '1rem' }}>Dates & Terms</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Quote Date</label>
                  <div>{new Date(quote.created_at).toLocaleDateString()}</div>
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Valid Until</label>
                  <div>{quote.valid_until ? new Date(quote.valid_until).toLocaleDateString() : '—'}</div>
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Payment Terms</label>
                  <div>{quote.payment_terms || 'Net 30'}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'activity' && (
          <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
            Activity history will appear here
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between',
        marginTop: '1.5rem',
        paddingTop: '1rem',
        borderTop: '1px solid var(--border-color)',
      }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button variant="secondary">
            <Icon name="download" size={14} /> Download PDF
          </Button>
          <Button variant="secondary">
            <Icon name="copy" size={14} /> Clone
          </Button>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button variant="secondary" onClick={onClose}>Close</Button>
          {quote.status === 'Draft' && (
            <Button variant="secondary" onClick={() => approveQuote.mutate()}>
              <Icon name="check" size={14} /> Submit for Approval
            </Button>
          )}
          {quote.status === 'Approved' && (
            <Button onClick={() => sendQuote.mutate()}>
              <Icon name="send" size={14} /> Send to Customer
            </Button>
          )}
          {quote.status === 'Draft' && (
            <Button>
              <Icon name="edit" size={14} /> Edit Quote
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// QUOTE FORM
// ============================================================================

const QuoteForm = ({ quote, onSave, onCancel }) => {
  const [values, setValues] = useState({
    name: quote?.name || '',
    opportunity_id: quote?.opportunity_id || '',
    valid_until: quote?.valid_until || getDefaultValidUntil(),
    payment_terms: quote?.payment_terms || 'Net 30',
    description: quote?.description || '',
  });
  const [lineItems, setLineItems] = useState([
    { product_id: '', product_name: '', quantity: 1, unit_price: 0 },
  ]);
  const [saving, setSaving] = useState(false);

  // Fetch opportunities
  const { data: oppsData } = useQuery(() => opportunitiesService.list({ limit: 50 }), []);
  const opportunities = oppsData?.data || [];

  // Fetch products
  const { data: productsData } = useQuery(() => productsService.list({ limit: 100 }), []);
  const products = productsData?.data || [];

  const addLineItem = () => {
    setLineItems([...lineItems, { product_id: '', product_name: '', quantity: 1, unit_price: 0 }]);
  };

  const removeLineItem = (index) => {
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const updateLineItem = (index, updates) => {
    const newItems = [...lineItems];
    newItems[index] = { ...newItems[index], ...updates };
    
    // If product changed, update price
    if (updates.product_id) {
      const product = products.find(p => p.id === updates.product_id);
      if (product) {
        newItems[index].product_name = product.name;
        newItems[index].unit_price = product.unit_price;
      }
    }
    
    setLineItems(newItems);
  };

  const total = lineItems.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({ ...values, line_items: lineItems, total_amount: total });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid-2" style={{ gap: '1rem' }}>
        <Input
          label="Quote Name *"
          value={values.name}
          onChange={(e) => setValues({ ...values, name: e.target.value })}
          required
        />
        <Select
          label="Opportunity"
          value={values.opportunity_id}
          onChange={(e) => setValues({ ...values, opportunity_id: e.target.value })}
          options={[
            { value: '', label: 'Select opportunity...' },
            ...opportunities.map(o => ({ value: o.id, label: o.name }))
          ]}
        />
        <Input
          label="Valid Until"
          type="date"
          value={values.valid_until}
          onChange={(e) => setValues({ ...values, valid_until: e.target.value })}
        />
        <Select
          label="Payment Terms"
          value={values.payment_terms}
          onChange={(e) => setValues({ ...values, payment_terms: e.target.value })}
          options={['Net 15', 'Net 30', 'Net 45', 'Net 60', 'Due on Receipt']}
        />
      </div>

      {/* Line Items */}
      <div style={{ marginTop: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h4>Line Items</h4>
          <Button type="button" variant="secondary" size="sm" onClick={addLineItem}>
            <Icon name="plus" size={14} /> Add Item
          </Button>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th style={{ width: 100 }}>Quantity</th>
                <th style={{ width: 120 }}>Unit Price</th>
                <th style={{ width: 120 }}>Total</th>
                <th style={{ width: 50 }}></th>
              </tr>
            </thead>
            <tbody>
              {lineItems.map((item, index) => (
                <tr key={index}>
                  <td>
                    <Select
                      value={item.product_id}
                      onChange={(e) => updateLineItem(index, { product_id: e.target.value })}
                      options={[
                        { value: '', label: 'Select product...' },
                        ...products.map(p => ({ value: p.id, label: p.name }))
                      ]}
                    />
                  </td>
                  <td>
                    <Input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateLineItem(index, { quantity: parseInt(e.target.value) || 1 })}
                    />
                  </td>
                  <td>
                    <Input
                      type="number"
                      step="0.01"
                      value={item.unit_price}
                      onChange={(e) => updateLineItem(index, { unit_price: parseFloat(e.target.value) || 0 })}
                    />
                  </td>
                  <td style={{ fontWeight: 500 }}>
                    {formatCurrency(item.quantity * item.unit_price)}
                  </td>
                  <td>
                    {lineItems.length > 1 && (
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="sm"
                        onClick={() => removeLineItem(index)}
                      >
                        <Icon name="trash" size={14} />
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="3" style={{ textAlign: 'right', fontWeight: 600 }}>Total:</td>
                <td style={{ fontWeight: 700, fontSize: '1.125rem' }}>{formatCurrency(total)}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={saving}>
          {quote ? 'Update Quote' : 'Create Quote'}
        </Button>
      </div>
    </form>
  );
};

// ============================================================================
// HELPERS
// ============================================================================

function formatCurrency(value) {
  if (value === null || value === undefined) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

function getStatusVariant(status) {
  const variants = {
    'Draft': 'gray',
    'Pending Approval': 'warning',
    'In Review': 'warning',
    'Approved': 'info',
    'Sent': 'primary',
    'Accepted': 'success',
    'Rejected': 'danger',
    'Expired': 'gray',
  };
  return variants[status] || 'gray';
}

function getDefaultValidUntil() {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  return date.toISOString().split('T')[0];
}

export default QuotesPage;
