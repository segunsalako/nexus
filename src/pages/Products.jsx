// ============================================================================
// NEXUS CRM/ERP - PRODUCTS PAGE
// Product catalog management
// ============================================================================

import React, { useState } from 'react';
import { useQuery, useModal, useToast, useMutation } from '../hooks';
import { productsService } from '../services/api';
import { 
  Icon, Button, Card, CardHeader, CardBody, Badge, 
  Spinner, EmptyState, Modal, Input, Select, Textarea, Tabs
} from '../components/ui';

const ProductsPage = () => {
  const toast = useToast();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const createModal = useModal();

  const { data, loading, refetch } = useQuery(() => productsService.list({ limit: 100 }), []);
  const products = data?.data || [];

  // Filter products
  const filteredProducts = products.filter(p => {
    if (activeTab === 'all') return true;
    if (activeTab === 'active') return p.is_active;
    if (activeTab === 'inactive') return !p.is_active;
    return p.family === activeTab;
  });

  // Get unique families
  const families = [...new Set(products.map(p => p.family).filter(Boolean))];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1><Icon name="package" /> Products</h1>
          <p>Manage your product catalog</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <div style={{ display: 'flex', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)' }}>
            <Button 
              variant={viewMode === 'grid' ? 'primary' : 'ghost'} 
              size="sm"
              onClick={() => setViewMode('grid')}
              style={{ borderRadius: 'var(--radius-lg) 0 0 var(--radius-lg)', border: 'none' }}
            >
              <Icon name="grid" size={16} />
            </Button>
            <Button 
              variant={viewMode === 'list' ? 'primary' : 'ghost'} 
              size="sm"
              onClick={() => setViewMode('list')}
              style={{ borderRadius: '0 var(--radius-lg) var(--radius-lg) 0', border: 'none' }}
            >
              <Icon name="menu" size={16} />
            </Button>
          </div>
          <Button onClick={() => createModal.open()}>
            <Icon name="plus" /> New Product
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        tabs={[
          { key: 'all', label: 'All Products', count: products.length },
          { key: 'active', label: 'Active', count: products.filter(p => p.is_active).length },
          { key: 'inactive', label: 'Inactive', count: products.filter(p => !p.is_active).length },
          ...families.map(f => ({ key: f, label: f })),
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
          <Spinner />
        </div>
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          icon="package"
          title="No products found"
          description={activeTab === 'all' 
            ? "Add your first product to the catalog"
            : `No ${activeTab} products`
          }
          action={
            <Button onClick={() => createModal.open()}>
              <Icon name="plus" /> Add Product
            </Button>
          }
        />
      ) : viewMode === 'grid' ? (
        <div className="grid-4" style={{ gap: '1rem', marginTop: '1rem' }}>
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onClick={() => setSelectedProduct(product)}
            />
          ))}
        </div>
      ) : (
        <Card style={{ marginTop: '1rem' }}>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Code</th>
                  <th>Family</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id} onClick={() => setSelectedProduct(product)} style={{ cursor: 'pointer' }}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{
                          width: 40,
                          height: 40,
                          borderRadius: 'var(--radius-md)',
                          background: 'var(--primary-light)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'var(--primary)',
                        }}>
                          <Icon name="package" size={18} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 500 }}>{product.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {product.description?.slice(0, 50)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td><code>{product.product_code}</code></td>
                    <td>{product.family || '—'}</td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(product.unit_price)}</td>
                    <td>
                      <Badge variant={product.is_active ? 'success' : 'gray'}>
                        {product.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td onClick={e => e.stopPropagation()}>
                      <Button variant="ghost" size="sm">
                        <Icon name="edit" size={14} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Product Detail Modal */}
      <Modal
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        title={selectedProduct?.name}
        size="lg"
      >
        {selectedProduct && (
          <ProductDetail
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
            onUpdate={() => {
              refetch();
              setSelectedProduct(null);
            }}
          />
        )}
      </Modal>

      {/* Create Product Modal */}
      <Modal
        isOpen={createModal.isOpen}
        onClose={createModal.close}
        title="New Product"
      >
        <ProductForm
          onSave={async (data) => {
            await productsService.create(data);
            toast.success('Product created');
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
// PRODUCT CARD
// ============================================================================

const ProductCard = ({ product, onClick }) => (
  <Card style={{ cursor: 'pointer' }} onClick={onClick}>
    <CardBody>
      <div style={{ 
        width: '100%', 
        height: 120, 
        background: 'var(--bg-secondary)',
        borderRadius: 'var(--radius-md)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '1rem',
      }}>
        <Icon name="package" size={40} style={{ color: 'var(--text-muted)', opacity: 0.5 }} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
        <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, margin: 0 }}>{product.name}</h3>
        <Badge variant={product.is_active ? 'success' : 'gray'} style={{ fontSize: '0.625rem' }}>
          {product.is_active ? 'Active' : 'Inactive'}
        </Badge>
      </div>

      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.75rem', minHeight: 36 }}>
        {product.description?.slice(0, 80) || 'No description'}
      </p>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--primary)' }}>
          {formatCurrency(product.unit_price)}
        </span>
        {product.family && (
          <Badge variant="gray">{product.family}</Badge>
        )}
      </div>
    </CardBody>
  </Card>
);

// ============================================================================
// PRODUCT DETAIL
// ============================================================================

const ProductDetail = ({ product, onClose, onUpdate }) => {
  const toast = useToast();
  const [editing, setEditing] = useState(false);

  const toggleActive = useMutation(
    async () => {
      await productsService.update(product.id, { is_active: !product.is_active });
    },
    {
      onSuccess: () => {
        toast.success(product.is_active ? 'Product deactivated' : 'Product activated');
        onUpdate();
      },
    }
  );

  if (editing) {
    return (
      <ProductForm
        product={product}
        onSave={async (data) => {
          await productsService.update(product.id, data);
          toast.success('Product updated');
          onUpdate();
        }}
        onCancel={() => setEditing(false)}
      />
    );
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{
          width: 80,
          height: 80,
          borderRadius: 'var(--radius-lg)',
          background: 'var(--primary-light)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--primary)',
        }}>
          <Icon name="package" size={32} />
        </div>
        <div style={{ flex: 1 }}>
          <h2 style={{ margin: '0 0 0.25rem' }}>{product.name}</h2>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Badge variant={product.is_active ? 'success' : 'gray'}>
              {product.is_active ? 'Active' : 'Inactive'}
            </Badge>
            {product.family && <Badge variant="gray">{product.family}</Badge>}
          </div>
        </div>
        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>
          {formatCurrency(product.unit_price)}
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid-2" style={{ gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Product Code</label>
          <div style={{ fontFamily: 'monospace' }}>{product.product_code || '—'}</div>
        </div>
        <div>
          <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>SKU</label>
          <div>{product.sku || '—'}</div>
        </div>
        <div>
          <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Unit of Measure</label>
          <div>{product.unit_of_measure || 'Each'}</div>
        </div>
        <div>
          <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Quantity in Stock</label>
          <div>{product.quantity_in_stock ?? '—'}</div>
        </div>
      </div>

      {/* Description */}
      {product.description && (
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Description</label>
          <p style={{ margin: '0.25rem 0 0' }}>{product.description}</p>
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
        <Button variant="secondary" onClick={() => toggleActive.mutate()}>
          <Icon name={product.is_active ? 'pause' : 'play'} />
          {product.is_active ? 'Deactivate' : 'Activate'}
        </Button>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button variant="secondary" onClick={onClose}>Close</Button>
          <Button onClick={() => setEditing(true)}>
            <Icon name="edit" /> Edit
          </Button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PRODUCT FORM
// ============================================================================

const ProductForm = ({ product, onSave, onCancel }) => {
  const [values, setValues] = useState({
    name: product?.name || '',
    product_code: product?.product_code || '',
    family: product?.family || '',
    unit_price: product?.unit_price || '',
    description: product?.description || '',
    is_active: product?.is_active ?? true,
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(values);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Input
        label="Product Name *"
        value={values.name}
        onChange={(e) => setValues({ ...values, name: e.target.value })}
        required
      />
      
      <div className="grid-2" style={{ gap: '1rem', marginTop: '1rem' }}>
        <Input
          label="Product Code"
          value={values.product_code}
          onChange={(e) => setValues({ ...values, product_code: e.target.value })}
        />
        <Select
          label="Product Family"
          value={values.family}
          onChange={(e) => setValues({ ...values, family: e.target.value })}
          options={[
            { value: '', label: 'Select family...' },
            { value: 'Licenses', label: 'Licenses' },
            { value: 'Services', label: 'Services' },
            { value: 'Support', label: 'Support' },
            { value: 'Hardware', label: 'Hardware' },
            { value: 'Software', label: 'Software' },
          ]}
        />
      </div>

      <div style={{ marginTop: '1rem' }}>
        <Input
          label="Unit Price *"
          type="number"
          step="0.01"
          value={values.unit_price}
          onChange={(e) => setValues({ ...values, unit_price: parseFloat(e.target.value) || '' })}
          required
        />
      </div>

      <div style={{ marginTop: '1rem' }}>
        <Textarea
          label="Description"
          value={values.description}
          onChange={(e) => setValues({ ...values, description: e.target.value })}
          rows={3}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={saving}>
          {product ? 'Update Product' : 'Create Product'}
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

export default ProductsPage;
