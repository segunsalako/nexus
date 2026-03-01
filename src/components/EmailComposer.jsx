// ============================================================================
// NEXUS CRM/ERP - EMAIL COMPOSER
// Rich email composer with templates and tracking
// ============================================================================

import React, { useState } from 'react';
import { useQuery, useMutation, useToast } from '../hooks';
import { contactsService, accountsService } from '../services/api';
import { 
  Icon, Button, Card, CardHeader, CardBody, Badge, Avatar,
  Modal, Input, Select, Textarea, Tabs
} from './ui';

// ============================================================================
// EMAIL COMPOSER MODAL
// ============================================================================

export const EmailComposer = ({
  isOpen,
  onClose,
  recipient = null,
  defaultSubject = '',
  defaultBody = '',
  relatedTo = null,
}) => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('compose');
  
  const [email, setEmail] = useState({
    to: recipient?.email || '',
    cc: '',
    bcc: '',
    subject: defaultSubject,
    body: defaultBody,
    template: '',
    trackOpens: true,
    trackClicks: true,
    scheduleSend: false,
    scheduledTime: '',
  });

  const [attachments, setAttachments] = useState([]);
  const [sending, setSending] = useState(false);
  const [showCc, setShowCc] = useState(false);

  // Email templates
  const templates = [
    { id: 'intro', name: 'Introduction', category: 'Sales' },
    { id: 'followup', name: 'Follow-up', category: 'Sales' },
    { id: 'proposal', name: 'Proposal', category: 'Sales' },
    { id: 'meeting_request', name: 'Meeting Request', category: 'Sales' },
    { id: 'thank_you', name: 'Thank You', category: 'General' },
    { id: 'case_update', name: 'Case Update', category: 'Support' },
  ];

  const applyTemplate = (templateId) => {
    const content = getTemplateContent(templateId, recipient);
    setEmail({
      ...email,
      subject: content.subject,
      body: content.body,
      template: templateId,
    });
    setActiveTab('compose');
  };

  const handleSend = async () => {
    if (!email.to || !email.subject) {
      toast.error('Please fill in required fields');
      return;
    }

    setSending(true);
    try {
      // In production, call email API
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Email sent successfully');
      onClose();
    } catch (err) {
      toast.error('Failed to send email');
    } finally {
      setSending(false);
    }
  };

  const handleAttachment = (e) => {
    const files = Array.from(e.target.files);
    setAttachments([...attachments, ...files.map(f => ({
      name: f.name,
      size: f.size,
      type: f.type,
    }))]);
  };

  const removeAttachment = (index) => {
    setAttachments(attachments.filter((_, i) => i !== index));
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New Email" size="xl">
      <div style={{ display: 'flex', flexDirection: 'column', height: '70vh' }}>
        {/* Tabs */}
        <Tabs
          tabs={[
            { key: 'compose', label: 'Compose' },
            { key: 'templates', label: 'Templates' },
            { key: 'settings', label: 'Settings' },
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        {/* Content */}
        <div style={{ flex: 1, overflow: 'auto', padding: '1rem 0' }}>
          {activeTab === 'compose' && (
            <ComposeTab
              email={email}
              setEmail={setEmail}
              showCc={showCc}
              setShowCc={setShowCc}
              attachments={attachments}
              onAttachment={handleAttachment}
              onRemoveAttachment={removeAttachment}
              recipient={recipient}
            />
          )}
          {activeTab === 'templates' && (
            <TemplatesTab templates={templates} onSelect={applyTemplate} />
          )}
          {activeTab === 'settings' && (
            <SettingsTab email={email} setEmail={setEmail} />
          )}
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: '1rem',
          borderTop: '1px solid var(--border-color)',
        }}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button variant="ghost" size="sm" title="Attach file">
              <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                <Icon name="paperclip" size={16} />
                <input type="file" multiple hidden onChange={handleAttachment} />
              </label>
            </Button>
            <Button variant="ghost" size="sm" title="Insert link">
              <Icon name="link" size={16} />
            </Button>
            <Button variant="ghost" size="sm" title="Insert image">
              <Icon name="image" size={16} />
            </Button>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button variant="secondary" onClick={onClose}>Discard</Button>
            <Button variant="secondary">
              <Icon name="clock" size={14} /> Schedule
            </Button>
            <Button onClick={handleSend} loading={sending}>
              <Icon name="send" size={14} /> Send
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

// ============================================================================
// COMPOSE TAB
// ============================================================================

const ComposeTab = ({ 
  email, 
  setEmail, 
  showCc, 
  setShowCc, 
  attachments,
  onAttachment,
  onRemoveAttachment,
  recipient,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      {/* To Field */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <label style={{ width: 50, fontSize: '0.875rem', color: 'var(--text-muted)' }}>To:</label>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {recipient && (
            <Badge variant="primary" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Avatar name={recipient.name || recipient.email} size="sm" />
              {recipient.name || recipient.email}
              <Icon name="x" size={12} style={{ cursor: 'pointer' }} onClick={() => setEmail({ ...email, to: '' })} />
            </Badge>
          )}
          <Input
            placeholder="Enter email address"
            value={email.to}
            onChange={(e) => setEmail({ ...email, to: e.target.value })}
            style={{ flex: 1, border: 'none', padding: '0.5rem 0' }}
          />
        </div>
        {!showCc && (
          <Button variant="ghost" size="sm" onClick={() => setShowCc(true)}>Cc/Bcc</Button>
        )}
      </div>

      {/* Cc/Bcc Fields */}
      {showCc && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <label style={{ width: 50, fontSize: '0.875rem', color: 'var(--text-muted)' }}>Cc:</label>
            <Input
              placeholder="Add Cc recipients"
              value={email.cc}
              onChange={(e) => setEmail({ ...email, cc: e.target.value })}
              style={{ flex: 1, border: 'none', padding: '0.5rem 0' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <label style={{ width: 50, fontSize: '0.875rem', color: 'var(--text-muted)' }}>Bcc:</label>
            <Input
              placeholder="Add Bcc recipients"
              value={email.bcc}
              onChange={(e) => setEmail({ ...email, bcc: e.target.value })}
              style={{ flex: 1, border: 'none', padding: '0.5rem 0' }}
            />
          </div>
        </>
      )}

      {/* Subject */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
        <label style={{ width: 50, fontSize: '0.875rem', color: 'var(--text-muted)' }}>Subject:</label>
        <Input
          placeholder="Email subject"
          value={email.subject}
          onChange={(e) => setEmail({ ...email, subject: e.target.value })}
          style={{ flex: 1, border: 'none', padding: '0.5rem 0', fontWeight: 500 }}
        />
      </div>

      {/* Body */}
      <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
        {/* Simple Toolbar */}
        <div style={{ 
          display: 'flex', 
          gap: '0.25rem', 
          marginBottom: '0.5rem',
          paddingBottom: '0.5rem',
          borderBottom: '1px solid var(--border-color)',
        }}>
          <Button variant="ghost" size="sm"><Icon name="bold" size={14} /></Button>
          <Button variant="ghost" size="sm"><Icon name="italic" size={14} /></Button>
          <Button variant="ghost" size="sm"><Icon name="underline" size={14} /></Button>
          <div style={{ width: 1, background: 'var(--border-color)', margin: '0 0.25rem' }} />
          <Button variant="ghost" size="sm"><Icon name="list" size={14} /></Button>
          <Button variant="ghost" size="sm"><Icon name="listOrdered" size={14} /></Button>
          <div style={{ width: 1, background: 'var(--border-color)', margin: '0 0.25rem' }} />
          <Button variant="ghost" size="sm"><Icon name="link" size={14} /></Button>
        </div>

        <textarea
          value={email.body}
          onChange={(e) => setEmail({ ...email, body: e.target.value })}
          placeholder="Write your message..."
          style={{
            width: '100%',
            minHeight: 250,
            border: 'none',
            resize: 'vertical',
            fontFamily: 'inherit',
            fontSize: '0.9375rem',
            lineHeight: 1.6,
            padding: 0,
            outline: 'none',
          }}
        />
      </div>

      {/* Attachments */}
      {attachments.length > 0 && (
        <div style={{ 
          borderTop: '1px solid var(--border-color)', 
          paddingTop: '0.75rem',
          display: 'flex',
          gap: '0.5rem',
          flexWrap: 'wrap',
        }}>
          {attachments.map((file, i) => (
            <div key={i} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 0.75rem',
              background: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.8125rem',
            }}>
              <Icon name="file" size={14} />
              <span>{file.name}</span>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                ({(file.size / 1024).toFixed(0)} KB)
              </span>
              <Icon 
                name="x" 
                size={14} 
                style={{ cursor: 'pointer' }} 
                onClick={() => onRemoveAttachment(i)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// TEMPLATES TAB
// ============================================================================

const TemplatesTab = ({ templates, onSelect }) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  const categories = ['all', ...new Set(templates.map(t => t.category))];

  const filteredTemplates = templates.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'all' || t.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div>
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
        <Input
          icon="search"
          placeholder="Search templates..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1 }}
        />
        <Select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          options={categories.map(c => ({ value: c, label: c === 'all' ? 'All Categories' : c }))}
          style={{ width: 150 }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
        {filteredTemplates.map(template => (
          <div
            key={template.id}
            onClick={() => onSelect(template.id)}
            style={{
              padding: '1rem',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-lg)',
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
            onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
            onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontWeight: 500 }}>{template.name}</span>
              <Badge variant="gray">{template.category}</Badge>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>
              Click to use this template
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// SETTINGS TAB
// ============================================================================

const SettingsTab = ({ email, setEmail }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ 
        padding: '1rem', 
        background: 'var(--bg-secondary)', 
        borderRadius: 'var(--radius-lg)' 
      }}>
        <h4 style={{ marginBottom: '1rem' }}>Tracking</h4>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={email.trackOpens}
            onChange={(e) => setEmail({ ...email, trackOpens: e.target.checked })}
          />
          <div>
            <div style={{ fontWeight: 500 }}>Track email opens</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Get notified when the recipient opens your email
            </div>
          </div>
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={email.trackClicks}
            onChange={(e) => setEmail({ ...email, trackClicks: e.target.checked })}
          />
          <div>
            <div style={{ fontWeight: 500 }}>Track link clicks</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Get notified when the recipient clicks links in your email
            </div>
          </div>
        </label>
      </div>

      <div style={{ 
        padding: '1rem', 
        background: 'var(--bg-secondary)', 
        borderRadius: 'var(--radius-lg)' 
      }}>
        <h4 style={{ marginBottom: '1rem' }}>Schedule</h4>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={email.scheduleSend}
            onChange={(e) => setEmail({ ...email, scheduleSend: e.target.checked })}
          />
          <div style={{ fontWeight: 500 }}>Schedule for later</div>
        </label>
        {email.scheduleSend && (
          <Input
            type="datetime-local"
            value={email.scheduledTime}
            onChange={(e) => setEmail({ ...email, scheduledTime: e.target.value })}
          />
        )}
      </div>
    </div>
  );
};

// ============================================================================
// HELPERS
// ============================================================================

function getTemplateContent(templateId, recipient) {
  const name = recipient?.first_name || recipient?.name || '[Name]';

  const templates = {
    intro: {
      subject: 'Introduction from Nexus CRM',
      body: `Hi ${name},

I hope this email finds you well. I wanted to reach out and introduce myself and our company.

[Your introduction here]

I'd love to schedule a brief call to learn more about your needs and explore how we might be able to help.

Would you have 15 minutes available this week?

Best regards,
[Your Name]`,
    },
    followup: {
      subject: 'Following up on our conversation',
      body: `Hi ${name},

I wanted to follow up on our recent conversation about [topic].

[Your follow-up content here]

Please let me know if you have any questions or if there's anything else I can help with.

Best regards,
[Your Name]`,
    },
    proposal: {
      subject: 'Proposal for [Project Name]',
      body: `Hi ${name},

Thank you for considering us for your upcoming project. I'm pleased to present our proposal for [project/service].

[Proposal summary]

I've attached the detailed proposal document for your review. Please let me know if you have any questions.

Looking forward to hearing from you.

Best regards,
[Your Name]`,
    },
    meeting_request: {
      subject: 'Meeting Request: [Topic]',
      body: `Hi ${name},

I would like to schedule a meeting to discuss [topic].

Would any of the following times work for you?
- [Option 1]
- [Option 2]
- [Option 3]

Please let me know what works best for your schedule.

Best regards,
[Your Name]`,
    },
    thank_you: {
      subject: 'Thank you!',
      body: `Hi ${name},

I wanted to take a moment to thank you for [reason].

[Additional message]

Best regards,
[Your Name]`,
    },
    case_update: {
      subject: 'Update on your support case [Case #]',
      body: `Hi ${name},

I wanted to provide you with an update on your support case.

Current Status: [Status]
Next Steps: [Next steps]

[Additional details]

Please don't hesitate to reach out if you have any questions.

Best regards,
[Your Name]
Support Team`,
    },
  };

  return templates[templateId] || { subject: '', body: '' };
}

export default EmailComposer;
