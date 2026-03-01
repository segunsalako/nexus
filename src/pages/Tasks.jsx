// ============================================================================
// NEXUS CRM/ERP - TASKS PAGE
// ============================================================================

import React, { useState } from 'react';
import { useQuery, useMutation, useToast } from '../hooks';
import { tasksService } from '../services/api';
import { 
  Icon, Button, Card, CardHeader, CardBody, Badge, 
  Checkbox, Spinner, EmptyState, Modal, Input, Select, Textarea
} from '../components/ui';

const TasksPage = () => {
  const toast = useToast();
  const [filter, setFilter] = useState('my'); // my, all, overdue
  const [showCreateModal, setShowCreateModal] = useState(false);

  const { data, loading, refetch } = useQuery(
    () => filter === 'my' ? tasksService.getMy() : tasksService.list({ limit: 100 }),
    [filter]
  );

  const completeMutation = useMutation(
    (id) => tasksService.complete(id),
    {
      onSuccess: () => {
        toast.success('Task completed!');
        refetch();
      }
    }
  );

  const tasks = data?.data || [];

  // Group tasks
  const today = new Date().toDateString();
  const overdueTasks = tasks.filter(t => t.due_date && new Date(t.due_date) < new Date() && t.status !== 'Completed');
  const todayTasks = tasks.filter(t => t.due_date && new Date(t.due_date).toDateString() === today);
  const upcomingTasks = tasks.filter(t => t.due_date && new Date(t.due_date) > new Date() && new Date(t.due_date).toDateString() !== today);
  const noDueDateTasks = tasks.filter(t => !t.due_date);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1><Icon name="check" /> Tasks</h1>
          <p>Manage your tasks and to-dos</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Icon name="plus" /> New Task
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="tabs" style={{ marginBottom: '1.5rem' }}>
        <div className={`tab ${filter === 'my' ? 'active' : ''}`} onClick={() => setFilter('my')}>
          My Tasks
        </div>
        <div className={`tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
          All Tasks
        </div>
        <div className={`tab ${filter === 'overdue' ? 'active' : ''}`} onClick={() => setFilter('overdue')}>
          Overdue <Badge variant="danger">{overdueTasks.length}</Badge>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
          <Spinner />
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon="check"
          title="No tasks"
          description="You're all caught up!"
          action={
            <Button onClick={() => setShowCreateModal(true)}>
              <Icon name="plus" /> Create Task
            </Button>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {overdueTasks.length > 0 && (
            <TaskGroup 
              title="Overdue" 
              tasks={overdueTasks} 
              variant="danger"
              onComplete={(id) => completeMutation.mutate(id)} 
            />
          )}
          {todayTasks.length > 0 && (
            <TaskGroup 
              title="Today" 
              tasks={todayTasks} 
              variant="warning"
              onComplete={(id) => completeMutation.mutate(id)} 
            />
          )}
          {upcomingTasks.length > 0 && (
            <TaskGroup 
              title="Upcoming" 
              tasks={upcomingTasks}
              onComplete={(id) => completeMutation.mutate(id)} 
            />
          )}
          {noDueDateTasks.length > 0 && (
            <TaskGroup 
              title="No Due Date" 
              tasks={noDueDateTasks}
              onComplete={(id) => completeMutation.mutate(id)} 
            />
          )}
        </div>
      )}

      {/* Create Task Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="New Task"
      >
        <CreateTaskForm
          onSave={async (data) => {
            await tasksService.create(data);
            toast.success('Task created');
            setShowCreateModal(false);
            refetch();
          }}
          onCancel={() => setShowCreateModal(false)}
        />
      </Modal>
    </div>
  );
};

// ============================================================================
// TASK GROUP
// ============================================================================

const TaskGroup = ({ title, tasks, variant, onComplete }) => (
  <Card>
    <CardHeader>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <h3 className="card-title">{title}</h3>
        <Badge variant={variant || 'gray'}>{tasks.length}</Badge>
      </div>
    </CardHeader>
    <div>
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} onComplete={onComplete} />
      ))}
    </div>
  </Card>
);

// ============================================================================
// TASK ITEM
// ============================================================================

const TaskItem = ({ task, onComplete }) => {
  const isCompleted = task.status === 'Completed';

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.75rem 1rem',
        borderBottom: '1px solid var(--border-color)',
        opacity: isCompleted ? 0.6 : 1,
      }}
    >
      <input
        type="checkbox"
        checked={isCompleted}
        onChange={() => !isCompleted && onComplete(task.id)}
        disabled={isCompleted}
      />
      <div style={{ flex: 1 }}>
        <div style={{ 
          fontWeight: 500, 
          fontSize: '0.875rem',
          textDecoration: isCompleted ? 'line-through' : 'none'
        }}>
          {task.subject}
        </div>
        {task.related_to_type && (
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {task.related_to_type}: {task.related_to_name || task.related_to_id}
          </div>
        )}
      </div>
      <Badge variant={getPriorityVariant(task.priority)}>{task.priority}</Badge>
      {task.due_date && (
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {formatDueDate(task.due_date)}
        </span>
      )}
    </div>
  );
};

// ============================================================================
// CREATE TASK FORM
// ============================================================================

const CreateTaskForm = ({ onSave, onCancel }) => {
  const [values, setValues] = useState({
    subject: '',
    priority: 'Normal',
    status: 'Not Started',
    due_date: '',
    description: '',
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
        label="Subject *"
        value={values.subject}
        onChange={(e) => setValues({ ...values, subject: e.target.value })}
        required
      />
      <div className="grid-2" style={{ gap: '1rem', marginTop: '1rem' }}>
        <Select
          label="Priority"
          value={values.priority}
          onChange={(e) => setValues({ ...values, priority: e.target.value })}
          options={['Low', 'Normal', 'High']}
        />
        <Input
          label="Due Date"
          type="date"
          value={values.due_date}
          onChange={(e) => setValues({ ...values, due_date: e.target.value })}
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
        <Button type="submit" loading={saving}>Create Task</Button>
      </div>
    </form>
  );
};

// ============================================================================
// HELPERS
// ============================================================================

function getPriorityVariant(priority) {
  const variants = { 'Low': 'gray', 'Normal': 'info', 'High': 'danger' };
  return variants[priority] || 'gray';
}

function formatDueDate(dateStr) {
  const date = new Date(dateStr);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default TasksPage;
