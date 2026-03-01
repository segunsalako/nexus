// ============================================================================
// NEXUS CRM/ERP - AI INSIGHTS PANEL
// AI-powered suggestions, summaries, and analysis
// ============================================================================

import React, { useState } from 'react';
import { useQuery, useMutation, useToast } from '../hooks';
import { aiService } from '../services/api';
import { 
  Icon, Button, Card, CardHeader, CardBody, Badge, Avatar,
  Modal, Input, Textarea, Spinner
} from './ui';
import { Sparkline } from './charts';

// ============================================================================
// AI INSIGHTS SIDEBAR PANEL
// ============================================================================

export const AIInsightsPanel = ({ 
  recordId, 
  recordType, 
  recordData,
  isOpen,
  onClose,
}) => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('insights');
  const [prompt, setPrompt] = useState('');

  // Fetch AI insights for the record
  const { data: insights, loading: insightsLoading, refetch } = useQuery(
    () => recordId ? aiService.getInsights(recordType, recordId) : null,
    [recordId, recordType]
  );

  // Generate content mutation
  const generate = useMutation(
    (params) => aiService.generate(params),
    {
      onSuccess: (data) => {
        toast.success('Content generated');
      },
      onError: (err) => toast.error(err.message),
    }
  );

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      right: 0,
      top: 64,
      bottom: 0,
      width: 380,
      background: 'var(--bg-primary)',
      borderLeft: '1px solid var(--border-color)',
      boxShadow: 'var(--shadow-xl)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 50,
    }}>
      {/* Header */}
      <div style={{
        padding: '1rem',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: 32,
            height: 32,
            borderRadius: 'var(--radius-lg)',
            background: 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
          }}>
            <Icon name="zap" size={18} />
          </div>
          <span style={{ fontWeight: 600 }}>AI Assistant</span>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <Icon name="x" size={18} />
        </Button>
      </div>

      {/* Tabs */}
      <div style={{ 
        display: 'flex', 
        borderBottom: '1px solid var(--border-color)',
        padding: '0 1rem',
      }}>
        {['insights', 'generate', 'ask'].map(tab => (
          <div
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '0.75rem 1rem',
              cursor: 'pointer',
              borderBottom: `2px solid ${activeTab === tab ? 'var(--primary)' : 'transparent'}`,
              color: activeTab === tab ? 'var(--primary)' : 'var(--text-secondary)',
              fontWeight: activeTab === tab ? 500 : 400,
              fontSize: '0.875rem',
              textTransform: 'capitalize',
            }}
          >
            {tab}
          </div>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'auto', padding: '1rem' }}>
        {activeTab === 'insights' && (
          <InsightsTab 
            insights={insights} 
            loading={insightsLoading}
            recordType={recordType}
            recordData={recordData}
          />
        )}
        {activeTab === 'generate' && (
          <GenerateTab 
            recordType={recordType}
            recordData={recordData}
            onGenerate={generate.mutate}
            loading={generate.loading}
          />
        )}
        {activeTab === 'ask' && (
          <AskTab 
            recordType={recordType}
            recordData={recordData}
          />
        )}
      </div>
    </div>
  );
};

// ============================================================================
// INSIGHTS TAB
// ============================================================================

const InsightsTab = ({ insights, loading, recordType, recordData }) => {
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <Spinner />
        <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Analyzing...</p>
      </div>
    );
  }

  // Mock insights based on record type
  const mockInsights = getMockInsights(recordType, recordData);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Summary */}
      <InsightCard
        icon="lightbulb"
        iconColor="#f59e0b"
        title="Summary"
        content={mockInsights.summary}
      />

      {/* Recommendations */}
      <InsightCard
        icon="target"
        iconColor="#10b981"
        title="Recommendations"
      >
        <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
          {mockInsights.recommendations.map((rec, i) => (
            <li key={i} style={{ marginBottom: '0.5rem', fontSize: '0.8125rem' }}>{rec}</li>
          ))}
        </ul>
      </InsightCard>

      {/* Risk Analysis */}
      {mockInsights.risks && (
        <InsightCard
          icon="alertTriangle"
          iconColor="#ef4444"
          title="Risk Analysis"
        >
          <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
            {mockInsights.risks.map((risk, i) => (
              <li key={i} style={{ marginBottom: '0.5rem', fontSize: '0.8125rem' }}>{risk}</li>
            ))}
          </ul>
        </InsightCard>
      )}

      {/* Similar Records */}
      {mockInsights.similar && (
        <InsightCard
          icon="users"
          iconColor="#6366f1"
          title="Similar Records"
        >
          {mockInsights.similar.map((item, i) => (
            <div key={i} style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.75rem',
              padding: '0.5rem 0',
              borderBottom: i < mockInsights.similar.length - 1 ? '1px solid var(--border-color)' : 'none',
            }}>
              <Avatar name={item.name} size="sm" />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.8125rem', fontWeight: 500 }}>{item.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.detail}</div>
              </div>
              <Badge variant="gray">{item.score}% match</Badge>
            </div>
          ))}
        </InsightCard>
      )}

      {/* Score */}
      {mockInsights.score && (
        <InsightCard
          icon="trendingUp"
          iconColor="#8b5cf6"
          title={mockInsights.score.label}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ 
              fontSize: '2rem', 
              fontWeight: 700, 
              color: getScoreColor(mockInsights.score.value)
            }}>
              {mockInsights.score.value}
            </div>
            <div style={{ flex: 1 }}>
              <div className="progress" style={{ height: 8 }}>
                <div 
                  className="progress-bar" 
                  style={{ 
                    width: `${mockInsights.score.value}%`,
                    background: getScoreColor(mockInsights.score.value)
                  }} 
                />
              </div>
            </div>
          </div>
        </InsightCard>
      )}
    </div>
  );
};

// ============================================================================
// GENERATE TAB
// ============================================================================

const GenerateTab = ({ recordType, recordData, onGenerate, loading }) => {
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [generatedContent, setGeneratedContent] = useState('');

  const templates = getTemplatesForType(recordType);

  const handleGenerate = async (template) => {
    setSelectedTemplate(template);
    // In production, call the AI service
    // For demo, show mock generated content
    setTimeout(() => {
      setGeneratedContent(getMockGeneratedContent(template, recordData));
    }, 1500);
  };

  return (
    <div>
      {!selectedTemplate ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            Select content to generate:
          </p>
          {templates.map(template => (
            <div
              key={template.id}
              onClick={() => handleGenerate(template)}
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                <Icon name={template.icon} size={18} style={{ color: 'var(--primary)' }} />
                <span style={{ fontWeight: 500 }}>{template.name}</span>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>
                {template.description}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => { setSelectedTemplate(null); setGeneratedContent(''); }}
            style={{ marginBottom: '1rem' }}
          >
            <Icon name="arrowLeft" size={14} /> Back
          </Button>

          <h4 style={{ marginBottom: '1rem' }}>{selectedTemplate.name}</h4>

          {!generatedContent ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <Spinner />
              <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Generating...</p>
            </div>
          ) : (
            <div>
              <div style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-lg)',
                padding: '1rem',
                fontSize: '0.875rem',
                lineHeight: 1.6,
                whiteSpace: 'pre-wrap',
                marginBottom: '1rem',
              }}>
                {generatedContent}
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Button size="sm"><Icon name="copy" size={14} /> Copy</Button>
                <Button size="sm" variant="secondary"><Icon name="refresh" size={14} /> Regenerate</Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// ASK TAB
// ============================================================================

const AskTab = ({ recordType, recordData }) => {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: `Hi! I'm your AI assistant. Ask me anything about this ${recordType.toLowerCase()} or how to best engage with it.` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    // Simulate AI response
    setTimeout(() => {
      const response = getMockChatResponse(input, recordType, recordData);
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
      setLoading(false);
    }, 1500);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Messages */}
      <div style={{ flex: 1, overflow: 'auto', marginBottom: '1rem' }}>
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              gap: '0.75rem',
              marginBottom: '1rem',
              flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
            }}
          >
            <div style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: msg.role === 'user' ? 'var(--primary)' : 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              flexShrink: 0,
            }}>
              <Icon name={msg.role === 'user' ? 'user' : 'zap'} size={14} />
            </div>
            <div style={{
              background: msg.role === 'user' ? 'var(--primary)' : 'var(--bg-secondary)',
              color: msg.role === 'user' ? 'white' : 'var(--text-primary)',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-lg)',
              maxWidth: '80%',
              fontSize: '0.875rem',
              lineHeight: 1.5,
            }}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <div style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
            }}>
              <Icon name="zap" size={14} />
            </div>
            <div style={{
              background: 'var(--bg-secondary)',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-lg)',
            }}>
              <span className="typing-indicator">Thinking...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <Input
          placeholder="Ask a question..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          style={{ flex: 1 }}
        />
        <Button onClick={handleSend} disabled={loading}>
          <Icon name="send" size={16} />
        </Button>
      </div>
    </div>
  );
};

// ============================================================================
// INSIGHT CARD
// ============================================================================

const InsightCard = ({ icon, iconColor, title, content, children }) => (
  <div style={{
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-lg)',
    padding: '1rem',
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
      <Icon name={icon} size={16} style={{ color: iconColor }} />
      <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{title}</span>
    </div>
    {content && <p style={{ fontSize: '0.8125rem', lineHeight: 1.5, margin: 0 }}>{content}</p>}
    {children}
  </div>
);

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getMockInsights(recordType, recordData) {
  const insights = {
    Opportunity: {
      summary: 'This opportunity has strong engagement signals and is progressing well through the pipeline. The deal size is above average for similar deals.',
      recommendations: [
        'Schedule a technical deep-dive with the customer\'s IT team',
        'Share relevant case studies from the finance industry',
        'Consider offering a pilot program to accelerate decision',
      ],
      risks: [
        'Competition from incumbent vendor mentioned in notes',
        'Budget approval may require VP-level sign-off',
      ],
      score: { label: 'Win Probability', value: 72 },
      similar: [
        { name: 'Acme Corp Deal', detail: 'Won - $125K', score: 85 },
        { name: 'TechStart Annual', detail: 'In Progress', score: 78 },
      ],
    },
    Account: {
      summary: 'This is a high-value account with strong growth potential. Recent engagement shows increasing interest in enterprise solutions.',
      recommendations: [
        'Expand relationship to other departments',
        'Propose annual business review meeting',
        'Identify cross-sell opportunities for services',
      ],
      score: { label: 'Health Score', value: 85 },
      similar: [
        { name: 'Global Finance Ltd', detail: 'Customer', score: 82 },
        { name: 'Tech Industries', detail: 'Prospect', score: 75 },
      ],
    },
    Lead: {
      summary: 'This lead shows high intent signals based on website activity and content engagement. Recommend prioritizing outreach.',
      recommendations: [
        'Call within 24 hours while interest is high',
        'Reference the whitepaper they downloaded',
        'Qualify budget and timeline during first call',
      ],
      score: { label: 'Lead Score', value: 88 },
    },
    Contact: {
      summary: 'Key decision-maker with influence over technology purchases. Has been responsive to previous outreach.',
      recommendations: [
        'Invite to upcoming webinar on industry trends',
        'Share personalized ROI analysis',
        'Request introduction to procurement team',
      ],
    },
    Case: {
      summary: 'Customer is frustrated with repeated issues. Escalation risk is high. Recommend immediate senior attention.',
      recommendations: [
        'Assign to senior support engineer',
        'Proactive outreach from account manager',
        'Prepare service credit proposal if needed',
      ],
      risks: [
        'Third case this month for same customer',
        'Customer mentioned considering alternatives',
      ],
      score: { label: 'Satisfaction Risk', value: 35 },
    },
  };

  return insights[recordType] || insights.Account;
}

function getTemplatesForType(recordType) {
  const templates = {
    Opportunity: [
      { id: 'email', name: 'Follow-up Email', icon: 'mail', description: 'Draft a personalized follow-up email' },
      { id: 'proposal', name: 'Proposal Summary', icon: 'fileText', description: 'Generate an executive proposal summary' },
      { id: 'objection', name: 'Objection Handling', icon: 'shield', description: 'Prepare responses to common objections' },
    ],
    Account: [
      { id: 'review', name: 'Account Review', icon: 'fileText', description: 'Generate an account health summary' },
      { id: 'upsell', name: 'Upsell Opportunities', icon: 'trendingUp', description: 'Identify expansion opportunities' },
    ],
    Lead: [
      { id: 'outreach', name: 'Initial Outreach', icon: 'mail', description: 'Draft first contact email' },
      { id: 'qualify', name: 'Qualification Script', icon: 'phone', description: 'Generate discovery call questions' },
    ],
    Contact: [
      { id: 'intro', name: 'Introduction Email', icon: 'mail', description: 'Draft a warm introduction' },
      { id: 'meeting', name: 'Meeting Request', icon: 'calendar', description: 'Generate meeting request email' },
    ],
    Case: [
      { id: 'response', name: 'Customer Response', icon: 'mail', description: 'Draft customer update email' },
      { id: 'summary', name: 'Case Summary', icon: 'fileText', description: 'Generate case summary for escalation' },
    ],
  };

  return templates[recordType] || templates.Account;
}

function getMockGeneratedContent(template, recordData) {
  const content = {
    email: `Subject: Following up on our conversation

Hi [Name],

Thank you for taking the time to meet with me yesterday. I really enjoyed learning about your goals for digital transformation this year.

As discussed, I've attached a case study from a similar company in your industry that achieved a 40% improvement in operational efficiency using our platform.

I'd love to schedule a follow-up call to discuss how we can tailor our solution to your specific needs. Are you available next Tuesday or Wednesday afternoon?

Looking forward to continuing our conversation.

Best regards,
[Your Name]`,
    proposal: `Executive Summary: Enterprise Platform Implementation

Prepared for: [Company Name]

Investment: $150,000
Implementation Timeline: 12 weeks
Expected ROI: 285% over 3 years

Key Benefits:
• 40% reduction in manual processes
• Real-time visibility across all departments
• Improved customer satisfaction scores
• Scalable infrastructure for growth

Recommended Next Steps:
1. Technical discovery session
2. Proof of concept deployment
3. Executive sponsor alignment`,
    outreach: `Subject: Quick question about [Company]'s growth plans

Hi [Name],

I noticed [Company] recently expanded into new markets – congratulations on the growth!

I work with companies like yours to streamline operations during rapid scaling. We recently helped a similar company reduce their operational overhead by 35% while doubling their customer base.

Would you be open to a brief call to explore if we might be able to help [Company] achieve similar results?

Best,
[Your Name]`,
  };

  return content[template.id] || content.email;
}

function getMockChatResponse(question, recordType, recordData) {
  const responses = [
    `Based on the data I have about this ${recordType.toLowerCase()}, I'd recommend focusing on building a stronger relationship with the key stakeholders. The engagement history shows they respond well to personalized outreach.`,
    `Looking at similar ${recordType.toLowerCase()}s in your pipeline, the ones that converted fastest typically had a technical validation step early in the process. Have you considered scheduling a demo?`,
    `The best next step would be to address any concerns they might have about implementation. I can help you draft a response that addresses common objections.`,
    `Based on my analysis, this ${recordType.toLowerCase()} has a higher than average probability of success. The key factors are the strong executive sponsorship and clear budget allocation.`,
  ];

  return responses[Math.floor(Math.random() * responses.length)];
}

function getScoreColor(score) {
  if (score >= 70) return 'var(--success)';
  if (score >= 40) return 'var(--warning)';
  return 'var(--danger)';
}

export default AIInsightsPanel;
