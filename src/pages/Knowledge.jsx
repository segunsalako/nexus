// ============================================================================
// NEXUS CRM/ERP - KNOWLEDGE BASE PAGE
// Article management and search for service
// ============================================================================

import React, { useState, useMemo } from 'react';
import { useQuery, useModal, useToast, useMutation } from '../hooks';
import { knowledgeService } from '../services/api';
import { 
  Icon, Button, Card, CardHeader, CardBody, Badge, Avatar,
  Spinner, EmptyState, Modal, Input, Select, Textarea, Tabs
} from '../components/ui';

const KnowledgePage = () => {
  const toast = useToast();
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const createModal = useModal();

  const { data, loading, refetch } = useQuery(() => knowledgeService.list({ limit: 100 }), []);
  const articles = data?.data || getMockArticles();

  // Get unique categories
  const categories = useMemo(() => {
    const cats = [...new Set(articles.map(a => a.category).filter(Boolean))];
    return cats;
  }, [articles]);

  // Filter articles
  const filteredArticles = useMemo(() => {
    return articles.filter(a => {
      const matchesCategory = activeCategory === 'all' || a.category === activeCategory;
      const matchesSearch = !searchQuery || 
        a.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.summary?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [articles, activeCategory, searchQuery]);

  // Group by category for display
  const groupedArticles = useMemo(() => {
    if (activeCategory !== 'all') {
      return { [activeCategory]: filteredArticles };
    }
    return filteredArticles.reduce((acc, article) => {
      const cat = article.category || 'Uncategorized';
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(article);
      return acc;
    }, {});
  }, [filteredArticles, activeCategory]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1><Icon name="book" /> Knowledge Base</h1>
          <p>Search articles and documentation</p>
        </div>
        <Button onClick={() => createModal.open()}>
          <Icon name="plus" /> New Article
        </Button>
      </div>

      {/* Search Bar */}
      <Card style={{ marginBottom: '1.5rem' }}>
        <CardBody style={{ padding: '1.5rem' }}>
          <div style={{ maxWidth: 600, margin: '0 auto' }}>
            <Input
              icon="search"
              placeholder="Search knowledge base..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ fontSize: '1rem' }}
            />
            <div style={{ 
              display: 'flex', 
              gap: '0.5rem', 
              marginTop: '1rem',
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}>
              <Button
                size="sm"
                variant={activeCategory === 'all' ? 'primary' : 'secondary'}
                onClick={() => setActiveCategory('all')}
              >
                All
              </Button>
              {categories.map(cat => (
                <Button
                  key={cat}
                  size="sm"
                  variant={activeCategory === cat ? 'primary' : 'secondary'}
                  onClick={() => setActiveCategory(cat)}
                >
                  {cat}
                </Button>
              ))}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Stats */}
      <div className="grid-4" style={{ gap: '1rem', marginBottom: '1.5rem' }}>
        <StatCard label="Total Articles" value={articles.length} icon="fileText" />
        <StatCard label="Categories" value={categories.length} icon="folder" />
        <StatCard label="Published" value={articles.filter(a => a.status === 'Published').length} icon="check" />
        <StatCard label="This Month" value={articles.filter(a => isThisMonth(a.created_at)).length} icon="calendar" />
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
          <Spinner />
        </div>
      ) : filteredArticles.length === 0 ? (
        <EmptyState
          icon="book"
          title={searchQuery ? 'No articles found' : 'No articles yet'}
          description={searchQuery 
            ? `No results for "${searchQuery}"`
            : 'Create your first knowledge article'
          }
          action={!searchQuery && (
            <Button onClick={() => createModal.open()}>
              <Icon name="plus" /> Create Article
            </Button>
          )}
        />
      ) : (
        <div>
          {Object.entries(groupedArticles).map(([category, categoryArticles]) => (
            <div key={category} style={{ marginBottom: '2rem' }}>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.75rem',
                marginBottom: '1rem',
              }}>
                <Icon name={getCategoryIcon(category)} style={{ color: 'var(--primary)' }} />
                <h2 style={{ margin: 0, fontSize: '1.125rem' }}>{category}</h2>
                <Badge variant="gray">{categoryArticles.length}</Badge>
              </div>

              <div className="grid-2" style={{ gap: '1rem' }}>
                {categoryArticles.map(article => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    onClick={() => setSelectedArticle(article)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Article Detail Modal */}
      <Modal
        isOpen={!!selectedArticle}
        onClose={() => setSelectedArticle(null)}
        title={selectedArticle?.title}
        size="xl"
      >
        {selectedArticle && (
          <ArticleDetail
            article={selectedArticle}
            onClose={() => setSelectedArticle(null)}
            onUpdate={() => {
              refetch();
              setSelectedArticle(null);
            }}
          />
        )}
      </Modal>

      {/* Create Article Modal */}
      <Modal
        isOpen={createModal.isOpen}
        onClose={createModal.close}
        title="New Article"
        size="lg"
      >
        <ArticleForm
          onSave={async (data) => {
            await knowledgeService.create(data);
            toast.success('Article created');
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
// STAT CARD
// ============================================================================

const StatCard = ({ label, value, icon }) => (
  <Card>
    <CardBody style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem' }}>
      <Icon name={icon} style={{ color: 'var(--text-muted)' }} />
      <div>
        <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{value}</div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{label}</div>
      </div>
    </CardBody>
  </Card>
);

// ============================================================================
// ARTICLE CARD
// ============================================================================

const ArticleCard = ({ article, onClick }) => (
  <Card style={{ cursor: 'pointer' }} onClick={onClick}>
    <CardBody>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
        <Badge variant={article.status === 'Published' ? 'success' : 'gray'}>
          {article.status}
        </Badge>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
          <Icon name="eye" size={12} /> {article.view_count || 0}
        </div>
      </div>

      <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.5rem' }}>
        {article.title}
      </h3>
      <p style={{ 
        fontSize: '0.8125rem', 
        color: 'var(--text-muted)', 
        marginBottom: '0.75rem',
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
      }}>
        {article.summary}
      </p>

      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        fontSize: '0.75rem',
        color: 'var(--text-muted)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Avatar name={article.author || 'Admin'} size="sm" />
          <span>{article.author || 'Admin'}</span>
        </div>
        <span>{formatDate(article.updated_at || article.created_at)}</span>
      </div>
    </CardBody>
  </Card>
);

// ============================================================================
// ARTICLE DETAIL
// ============================================================================

const ArticleDetail = ({ article, onClose, onUpdate }) => {
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [helpful, setHelpful] = useState(null);

  const markHelpful = useMutation(
    (isHelpful) => knowledgeService.markHelpful(article.id, isHelpful),
    {
      onSuccess: (_, isHelpful) => {
        setHelpful(isHelpful);
        toast.success('Thanks for your feedback!');
      }
    }
  );

  const publishArticle = useMutation(
    () => knowledgeService.publish(article.id),
    {
      onSuccess: () => {
        toast.success('Article published');
        onUpdate();
      }
    }
  );

  if (editing) {
    return (
      <ArticleForm
        article={article}
        onSave={async (data) => {
          await knowledgeService.update(article.id, data);
          toast.success('Article updated');
          onUpdate();
        }}
        onCancel={() => setEditing(false)}
      />
    );
  }

  return (
    <div>
      {/* Metadata */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '1rem',
        marginBottom: '1.5rem',
        paddingBottom: '1rem',
        borderBottom: '1px solid var(--border-color)',
      }}>
        <Badge variant={article.status === 'Published' ? 'success' : 'gray'}>
          {article.status}
        </Badge>
        <Badge variant="gray">{article.category}</Badge>
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
          <Icon name="eye" size={14} /> {article.view_count || 0} views
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
          <Icon name="thumbsUp" size={14} /> {article.helpful_count || 0} helpful
        </div>
      </div>

      {/* Content */}
      <div style={{ marginBottom: '1.5rem' }}>
        {article.summary && (
          <p style={{ 
            fontSize: '1rem', 
            color: 'var(--text-secondary)',
            fontStyle: 'italic',
            marginBottom: '1.5rem',
            paddingLeft: '1rem',
            borderLeft: '3px solid var(--primary)',
          }}>
            {article.summary}
          </p>
        )}

        <div 
          style={{ lineHeight: 1.7 }}
          dangerouslySetInnerHTML={{ __html: formatContent(article.content || article.body) }}
        />
      </div>

      {/* Helpful? */}
      {article.status === 'Published' && (
        <div style={{ 
          padding: '1rem',
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-lg)',
          textAlign: 'center',
          marginBottom: '1.5rem',
        }}>
          <p style={{ marginBottom: '0.75rem' }}>Was this article helpful?</p>
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
            <Button 
              variant={helpful === true ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => markHelpful.mutate(true)}
              disabled={helpful !== null}
            >
              <Icon name="thumbsUp" size={14} /> Yes
            </Button>
            <Button 
              variant={helpful === false ? 'danger' : 'secondary'}
              size="sm"
              onClick={() => markHelpful.mutate(false)}
              disabled={helpful !== null}
            >
              <Icon name="thumbsDown" size={14} /> No
            </Button>
          </div>
        </div>
      )}

      {/* Related Articles */}
      {article.related_articles && article.related_articles.length > 0 && (
        <div style={{ marginBottom: '1.5rem' }}>
          <h4 style={{ marginBottom: '0.75rem' }}>Related Articles</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {article.related_articles.map(related => (
              <div 
                key={related.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.5rem',
                  background: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                }}
              >
                <Icon name="fileText" size={14} />
                <span style={{ fontSize: '0.875rem' }}>{related.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between',
        paddingTop: '1rem',
        borderTop: '1px solid var(--border-color)',
      }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {article.status === 'Draft' && (
            <Button variant="secondary" onClick={() => publishArticle.mutate()}>
              <Icon name="send" size={14} /> Publish
            </Button>
          )}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button variant="secondary" onClick={onClose}>Close</Button>
          <Button onClick={() => setEditing(true)}>
            <Icon name="edit" size={14} /> Edit
          </Button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// ARTICLE FORM
// ============================================================================

const ArticleForm = ({ article, onSave, onCancel }) => {
  const [values, setValues] = useState({
    title: article?.title || '',
    category: article?.category || '',
    summary: article?.summary || '',
    content: article?.content || article?.body || '',
    status: article?.status || 'Draft',
    keywords: article?.keywords || '',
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
        label="Title *"
        value={values.title}
        onChange={(e) => setValues({ ...values, title: e.target.value })}
        required
      />
      
      <div className="grid-2" style={{ gap: '1rem', marginTop: '1rem' }}>
        <Select
          label="Category"
          value={values.category}
          onChange={(e) => setValues({ ...values, category: e.target.value })}
          options={[
            { value: '', label: 'Select category...' },
            { value: 'Getting Started', label: 'Getting Started' },
            { value: 'Account Management', label: 'Account Management' },
            { value: 'Billing & Payments', label: 'Billing & Payments' },
            { value: 'Technical Support', label: 'Technical Support' },
            { value: 'Features & How-To', label: 'Features & How-To' },
            { value: 'Troubleshooting', label: 'Troubleshooting' },
            { value: 'FAQs', label: 'FAQs' },
          ]}
        />
        <Select
          label="Status"
          value={values.status}
          onChange={(e) => setValues({ ...values, status: e.target.value })}
          options={['Draft', 'Published', 'Archived']}
        />
      </div>

      <div style={{ marginTop: '1rem' }}>
        <Textarea
          label="Summary"
          value={values.summary}
          onChange={(e) => setValues({ ...values, summary: e.target.value })}
          rows={2}
          placeholder="Brief description of the article..."
        />
      </div>

      <div style={{ marginTop: '1rem' }}>
        <Textarea
          label="Content *"
          value={values.content}
          onChange={(e) => setValues({ ...values, content: e.target.value })}
          rows={12}
          placeholder="Write your article content here... (Markdown supported)"
          required
        />
      </div>

      <div style={{ marginTop: '1rem' }}>
        <Input
          label="Keywords (comma separated)"
          value={values.keywords}
          onChange={(e) => setValues({ ...values, keywords: e.target.value })}
          placeholder="login, password, reset, account"
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={saving}>
          {article ? 'Update Article' : 'Create Article'}
        </Button>
      </div>
    </form>
  );
};

// ============================================================================
// HELPERS
// ============================================================================

function getMockArticles() {
  return [
    { id: 1, title: 'Getting Started with Nexus CRM', category: 'Getting Started', status: 'Published', summary: 'Learn the basics of using Nexus CRM for your business', view_count: 1250, helpful_count: 98, author: 'Admin', created_at: '2024-01-15' },
    { id: 2, title: 'How to Create Your First Account', category: 'Getting Started', status: 'Published', summary: 'Step-by-step guide to creating accounts in Nexus', view_count: 890, helpful_count: 72, author: 'Admin', created_at: '2024-01-10' },
    { id: 3, title: 'Managing Contacts and Leads', category: 'Features & How-To', status: 'Published', summary: 'Best practices for organizing your contacts and leads', view_count: 675, helpful_count: 55, author: 'Sarah J', created_at: '2024-01-20' },
    { id: 4, title: 'Understanding the Sales Pipeline', category: 'Features & How-To', status: 'Published', summary: 'How to track opportunities through your sales pipeline', view_count: 543, helpful_count: 48, author: 'Admin', created_at: '2024-01-25' },
    { id: 5, title: 'Common Login Issues and Solutions', category: 'Troubleshooting', status: 'Published', summary: 'Resolve common authentication problems', view_count: 1820, helpful_count: 142, author: 'Support', created_at: '2024-01-05' },
    { id: 6, title: 'Password Reset Guide', category: 'Account Management', status: 'Published', summary: 'How to reset your password if you forgot it', view_count: 2340, helpful_count: 186, author: 'Support', created_at: '2024-01-02' },
    { id: 7, title: 'Billing FAQ', category: 'Billing & Payments', status: 'Published', summary: 'Frequently asked questions about billing and payments', view_count: 432, helpful_count: 38, author: 'Admin', created_at: '2024-01-18' },
    { id: 8, title: 'API Integration Guide', category: 'Technical Support', status: 'Draft', summary: 'How to integrate with the Nexus API', view_count: 0, helpful_count: 0, author: 'Dev Team', created_at: '2024-01-28' },
  ];
}

function getCategoryIcon(category) {
  const icons = {
    'Getting Started': 'playCircle',
    'Account Management': 'users',
    'Billing & Payments': 'creditCard',
    'Technical Support': 'tool',
    'Features & How-To': 'helpCircle',
    'Troubleshooting': 'alertTriangle',
    'FAQs': 'messageCircle',
  };
  return icons[category] || 'folder';
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric' 
  });
}

function formatContent(content) {
  if (!content) return '<p>No content available.</p>';
  // Simple markdown-like formatting
  return content
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
    .replace(/\*(.*)\*/gim, '<em>$1</em>')
    .replace(/\n/gim, '<br/>');
}

function isThisMonth(dateStr) {
  if (!dateStr) return false;
  const date = new Date(dateStr);
  const now = new Date();
  return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
}

export default KnowledgePage;
