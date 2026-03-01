// ============================================================================
// NEXUS CRM/ERP - CALENDAR PAGE
// Event and activity calendar with multiple views
// ============================================================================

import React, { useState, useMemo } from 'react';
import { useQuery, useModal, useToast } from '../hooks';
import { eventsService, tasksService } from '../services/api';
import { 
  Icon, Button, Card, CardHeader, CardBody, Badge, 
  Modal, Input, Select, Textarea, Avatar
} from '../components/ui';

const CalendarPage = () => {
  const toast = useToast();
  const [viewMode, setViewMode] = useState('month'); // month, week, day
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState(null);
  const createModal = useModal();

  // Fetch events
  const { data: eventsData, refetch } = useQuery(() => eventsService.list({ limit: 100 }), []);
  const { data: tasksData } = useQuery(() => tasksService.getMy(), []);

  const events = eventsData?.data || [];
  const tasks = tasksData?.data || [];

  // Mock events for demo
  const mockEvents = [
    { id: 1, subject: 'Sales Team Meeting', start_datetime: '2026-01-30T10:00:00', end_datetime: '2026-01-30T11:00:00', type: 'Meeting', location: 'Conference Room A' },
    { id: 2, subject: 'Call with Acme Corp', start_datetime: '2026-01-30T14:00:00', end_datetime: '2026-01-30T14:30:00', type: 'Call', related_to: 'Acme Corporation' },
    { id: 3, subject: 'Product Demo', start_datetime: '2026-01-31T09:00:00', end_datetime: '2026-01-31T10:30:00', type: 'Meeting', location: 'Zoom' },
    { id: 4, subject: 'Quarterly Review', start_datetime: '2026-02-01T15:00:00', end_datetime: '2026-02-01T16:00:00', type: 'Meeting', location: 'Board Room' },
    { id: 5, subject: 'Training Session', start_datetime: '2026-02-03T13:00:00', end_datetime: '2026-02-03T15:00:00', type: 'Other', location: 'Training Room' },
  ];

  const displayEvents = events.length > 0 ? events : mockEvents;

  // Navigation
  const goToToday = () => setCurrentDate(new Date());
  const goToPrev = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'month') newDate.setMonth(newDate.getMonth() - 1);
    else if (viewMode === 'week') newDate.setDate(newDate.getDate() - 7);
    else newDate.setDate(newDate.getDate() - 1);
    setCurrentDate(newDate);
  };
  const goToNext = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'month') newDate.setMonth(newDate.getMonth() + 1);
    else if (viewMode === 'week') newDate.setDate(newDate.getDate() + 7);
    else newDate.setDate(newDate.getDate() + 1);
    setCurrentDate(newDate);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1><Icon name="calendar" /> Calendar</h1>
          <p>Manage your events and schedule</p>
        </div>
        <Button onClick={() => createModal.open()}>
          <Icon name="plus" /> New Event
        </Button>
      </div>

      <Card>
        {/* Calendar Header */}
        <CardHeader>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Button variant="secondary" size="sm" onClick={goToToday}>Today</Button>
            <div style={{ display: 'flex', gap: '0.25rem' }}>
              <Button variant="ghost" size="sm" onClick={goToPrev}>
                <Icon name="chevronLeft" size={16} />
              </Button>
              <Button variant="ghost" size="sm" onClick={goToNext}>
                <Icon name="chevronRight" size={16} />
              </Button>
            </div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, margin: 0 }}>
              {currentDate.toLocaleDateString('en-US', { 
                month: 'long', 
                year: 'numeric',
                ...(viewMode === 'day' && { day: 'numeric' })
              })}
            </h2>
          </div>
          <div style={{ display: 'flex', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)' }}>
            {['month', 'week', 'day'].map((mode) => (
              <Button
                key={mode}
                variant={viewMode === mode ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode(mode)}
                style={{ borderRadius: mode === 'month' ? 'var(--radius-lg) 0 0 var(--radius-lg)' : mode === 'day' ? '0 var(--radius-lg) var(--radius-lg) 0' : '0', border: 'none' }}
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </Button>
            ))}
          </div>
        </CardHeader>

        {/* Calendar Body */}
        <CardBody style={{ padding: 0 }}>
          {viewMode === 'month' && (
            <MonthView
              currentDate={currentDate}
              events={displayEvents}
              onSelectEvent={setSelectedEvent}
              onSelectDate={(date) => {
                setCurrentDate(date);
                setViewMode('day');
              }}
            />
          )}
          {viewMode === 'week' && (
            <WeekView
              currentDate={currentDate}
              events={displayEvents}
              onSelectEvent={setSelectedEvent}
            />
          )}
          {viewMode === 'day' && (
            <DayView
              currentDate={currentDate}
              events={displayEvents}
              onSelectEvent={setSelectedEvent}
            />
          )}
        </CardBody>
      </Card>

      {/* Event Detail Modal */}
      <Modal
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.subject}
      >
        {selectedEvent && <EventDetail event={selectedEvent} />}
      </Modal>

      {/* Create Event Modal */}
      <Modal
        isOpen={createModal.isOpen}
        onClose={createModal.close}
        title="New Event"
      >
        <CreateEventForm
          onSave={() => {
            createModal.close();
            toast.success('Event created');
            refetch();
          }}
          onCancel={createModal.close}
        />
      </Modal>
    </div>
  );
};

// ============================================================================
// MONTH VIEW
// ============================================================================

const MonthView = ({ currentDate, events, onSelectEvent, onSelectDate }) => {
  const { days, startDay } = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startDay = firstDay.getDay();
    
    const days = [];
    // Previous month days
    const prevMonthLast = new Date(year, month, 0).getDate();
    for (let i = startDay - 1; i >= 0; i--) {
      days.push({ day: prevMonthLast - i, isCurrentMonth: false, date: new Date(year, month - 1, prevMonthLast - i) });
    }
    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ day: i, isCurrentMonth: true, date: new Date(year, month, i) });
    }
    // Next month days
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({ day: i, isCurrentMonth: false, date: new Date(year, month + 1, i) });
    }
    
    return { days, startDay };
  }, [currentDate]);

  const getEventsForDay = (date) => {
    return events.filter(e => {
      const eventDate = new Date(e.start_datetime);
      return eventDate.toDateString() === date.toDateString();
    });
  };

  const today = new Date().toDateString();

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
      {/* Header */}
      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
        <div
          key={day}
          style={{
            padding: '0.75rem',
            textAlign: 'center',
            fontWeight: 600,
            fontSize: '0.75rem',
            color: 'var(--text-muted)',
            borderBottom: '1px solid var(--border-color)',
          }}
        >
          {day}
        </div>
      ))}

      {/* Days */}
      {days.map((day, i) => {
        const dayEvents = getEventsForDay(day.date);
        const isToday = day.date.toDateString() === today;

        return (
          <div
            key={i}
            onClick={() => onSelectDate(day.date)}
            style={{
              minHeight: 100,
              padding: '0.5rem',
              borderRight: (i + 1) % 7 !== 0 ? '1px solid var(--border-color)' : 'none',
              borderBottom: '1px solid var(--border-color)',
              background: isToday ? 'var(--primary-light)' : day.isCurrentMonth ? 'var(--bg-primary)' : 'var(--bg-secondary)',
              cursor: 'pointer',
            }}
          >
            <div style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.8125rem',
              fontWeight: isToday ? 600 : 400,
              color: day.isCurrentMonth ? 'var(--text-primary)' : 'var(--text-muted)',
              background: isToday ? 'var(--primary)' : 'transparent',
              ...(isToday && { color: 'white' }),
            }}>
              {day.day}
            </div>
            <div style={{ marginTop: '0.25rem' }}>
              {dayEvents.slice(0, 3).map((event, j) => (
                <div
                  key={j}
                  onClick={(e) => { e.stopPropagation(); onSelectEvent(event); }}
                  style={{
                    fontSize: '0.6875rem',
                    padding: '0.125rem 0.25rem',
                    marginBottom: '0.125rem',
                    borderRadius: 'var(--radius-sm)',
                    background: getEventColor(event.type),
                    color: 'white',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    cursor: 'pointer',
                  }}
                >
                  {event.subject}
                </div>
              ))}
              {dayEvents.length > 3 && (
                <div style={{ fontSize: '0.625rem', color: 'var(--text-muted)' }}>
                  +{dayEvents.length - 3} more
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ============================================================================
// WEEK VIEW
// ============================================================================

const WeekView = ({ currentDate, events, onSelectEvent }) => {
  const weekDays = useMemo(() => {
    const days = [];
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(day.getDate() + i);
      days.push(day);
    }
    return days;
  }, [currentDate]);

  const hours = Array.from({ length: 12 }, (_, i) => i + 8); // 8 AM to 7 PM
  const today = new Date().toDateString();

  const getEventsForDayAndHour = (date, hour) => {
    return events.filter(e => {
      const eventDate = new Date(e.start_datetime);
      return eventDate.toDateString() === date.toDateString() && eventDate.getHours() === hour;
    });
  };

  return (
    <div style={{ display: 'flex', overflow: 'auto' }}>
      {/* Time Column */}
      <div style={{ width: 60, flexShrink: 0 }}>
        <div style={{ height: 60, borderBottom: '1px solid var(--border-color)' }} />
        {hours.map((hour) => (
          <div
            key={hour}
            style={{
              height: 60,
              padding: '0.25rem',
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
              borderBottom: '1px solid var(--border-color)',
            }}
          >
            {hour % 12 || 12} {hour >= 12 ? 'PM' : 'AM'}
          </div>
        ))}
      </div>

      {/* Days */}
      {weekDays.map((day, i) => {
        const isToday = day.toDateString() === today;
        return (
          <div key={i} style={{ flex: 1, minWidth: 100 }}>
            {/* Day Header */}
            <div style={{
              height: 60,
              padding: '0.5rem',
              textAlign: 'center',
              borderBottom: '1px solid var(--border-color)',
              borderLeft: '1px solid var(--border-color)',
              background: isToday ? 'var(--primary-light)' : 'transparent',
            }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {day.toLocaleDateString('en-US', { weekday: 'short' })}
              </div>
              <div style={{
                fontSize: '1.25rem',
                fontWeight: isToday ? 700 : 400,
                color: isToday ? 'var(--primary)' : 'var(--text-primary)',
              }}>
                {day.getDate()}
              </div>
            </div>

            {/* Hour Slots */}
            {hours.map((hour) => {
              const slotEvents = getEventsForDayAndHour(day, hour);
              return (
                <div
                  key={hour}
                  style={{
                    height: 60,
                    borderBottom: '1px solid var(--border-color)',
                    borderLeft: '1px solid var(--border-color)',
                    position: 'relative',
                    padding: '0.125rem',
                  }}
                >
                  {slotEvents.map((event, j) => (
                    <div
                      key={j}
                      onClick={() => onSelectEvent(event)}
                      style={{
                        fontSize: '0.6875rem',
                        padding: '0.25rem',
                        borderRadius: 'var(--radius-sm)',
                        background: getEventColor(event.type),
                        color: 'white',
                        cursor: 'pointer',
                        marginBottom: '0.125rem',
                      }}
                    >
                      {event.subject}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

// ============================================================================
// DAY VIEW
// ============================================================================

const DayView = ({ currentDate, events, onSelectEvent }) => {
  const hours = Array.from({ length: 14 }, (_, i) => i + 7); // 7 AM to 8 PM

  const dayEvents = events.filter(e => {
    const eventDate = new Date(e.start_datetime);
    return eventDate.toDateString() === currentDate.toDateString();
  });

  const getEventForHour = (hour) => {
    return dayEvents.filter(e => {
      const eventHour = new Date(e.start_datetime).getHours();
      return eventHour === hour;
    });
  };

  return (
    <div>
      {/* All Day Events */}
      {dayEvents.filter(e => e.is_all_day).length > 0 && (
        <div style={{ padding: '0.5rem 1rem', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-secondary)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>All Day</div>
          {dayEvents.filter(e => e.is_all_day).map((event, i) => (
            <div
              key={i}
              onClick={() => onSelectEvent(event)}
              style={{
                padding: '0.5rem',
                background: getEventColor(event.type),
                color: 'white',
                borderRadius: 'var(--radius-sm)',
                marginBottom: '0.25rem',
                cursor: 'pointer',
              }}
            >
              {event.subject}
            </div>
          ))}
        </div>
      )}

      {/* Hourly Schedule */}
      {hours.map((hour) => {
        const hourEvents = getEventForHour(hour);
        return (
          <div
            key={hour}
            style={{
              display: 'flex',
              borderBottom: '1px solid var(--border-color)',
              minHeight: 60,
            }}
          >
            <div style={{
              width: 80,
              padding: '0.5rem',
              fontSize: '0.8125rem',
              color: 'var(--text-muted)',
              borderRight: '1px solid var(--border-color)',
            }}>
              {hour % 12 || 12}:00 {hour >= 12 ? 'PM' : 'AM'}
            </div>
            <div style={{ flex: 1, padding: '0.25rem' }}>
              {hourEvents.map((event, i) => {
                const startTime = new Date(event.start_datetime);
                const endTime = new Date(event.end_datetime);
                const duration = (endTime - startTime) / (1000 * 60); // minutes

                return (
                  <div
                    key={i}
                    onClick={() => onSelectEvent(event)}
                    style={{
                      padding: '0.5rem',
                      background: getEventColor(event.type),
                      color: 'white',
                      borderRadius: 'var(--radius-md)',
                      marginBottom: '0.25rem',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontWeight: 500 }}>{event.subject}</div>
                    <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>
                      {startTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} - 
                      {endTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                      {event.location && ` • ${event.location}`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ============================================================================
// EVENT DETAIL
// ============================================================================

const EventDetail = ({ event }) => (
  <div>
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
      <Badge variant={getEventTypeVariant(event.type)}>{event.type}</Badge>
    </div>

    <div style={{ display: 'grid', gap: '1rem' }}>
      <div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>When</div>
        <div style={{ fontWeight: 500 }}>
          {new Date(event.start_datetime).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
        </div>
        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          {new Date(event.start_datetime).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} - 
          {new Date(event.end_datetime).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
        </div>
      </div>

      {event.location && (
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Location</div>
          <div style={{ fontWeight: 500 }}>{event.location}</div>
        </div>
      )}

      {event.related_to && (
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Related To</div>
          <div style={{ fontWeight: 500 }}>{event.related_to}</div>
        </div>
      )}

      {event.description && (
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Description</div>
          <div style={{ fontSize: '0.875rem' }}>{event.description}</div>
        </div>
      )}
    </div>

    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem' }}>
      <Button variant="secondary"><Icon name="edit" /> Edit</Button>
      <Button variant="danger"><Icon name="trash" /> Delete</Button>
    </div>
  </div>
);

// ============================================================================
// CREATE EVENT FORM
// ============================================================================

const CreateEventForm = ({ onSave, onCancel }) => {
  const [values, setValues] = useState({
    subject: '',
    type: 'Meeting',
    start_date: new Date().toISOString().split('T')[0],
    start_time: '09:00',
    end_date: new Date().toISOString().split('T')[0],
    end_time: '10:00',
    location: '',
    description: '',
    is_all_day: false,
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(); }}>
      <Input
        label="Subject *"
        value={values.subject}
        onChange={(e) => setValues({ ...values, subject: e.target.value })}
        required
      />
      
      <Select
        label="Type"
        value={values.type}
        onChange={(e) => setValues({ ...values, type: e.target.value })}
        options={['Meeting', 'Call', 'Email', 'Task', 'Other']}
        style={{ marginTop: '1rem' }}
      />

      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '1rem 0' }}>
        <input
          type="checkbox"
          checked={values.is_all_day}
          onChange={(e) => setValues({ ...values, is_all_day: e.target.checked })}
        />
        All Day Event
      </label>

      <div className="grid-2" style={{ gap: '1rem' }}>
        <Input
          label="Start Date *"
          type="date"
          value={values.start_date}
          onChange={(e) => setValues({ ...values, start_date: e.target.value })}
          required
        />
        {!values.is_all_day && (
          <Input
            label="Start Time"
            type="time"
            value={values.start_time}
            onChange={(e) => setValues({ ...values, start_time: e.target.value })}
          />
        )}
        <Input
          label="End Date *"
          type="date"
          value={values.end_date}
          onChange={(e) => setValues({ ...values, end_date: e.target.value })}
          required
        />
        {!values.is_all_day && (
          <Input
            label="End Time"
            type="time"
            value={values.end_time}
            onChange={(e) => setValues({ ...values, end_time: e.target.value })}
          />
        )}
      </div>

      <Input
        label="Location"
        value={values.location}
        onChange={(e) => setValues({ ...values, location: e.target.value })}
        placeholder="Conference room, Zoom link, etc."
        style={{ marginTop: '1rem' }}
      />

      <Textarea
        label="Description"
        value={values.description}
        onChange={(e) => setValues({ ...values, description: e.target.value })}
        rows={3}
        style={{ marginTop: '1rem' }}
      />

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit">Create Event</Button>
      </div>
    </form>
  );
};

// ============================================================================
// HELPERS
// ============================================================================

function getEventColor(type) {
  const colors = {
    'Meeting': '#6366f1',
    'Call': '#10b981',
    'Email': '#3b82f6',
    'Task': '#f59e0b',
    'Other': '#8b5cf6',
  };
  return colors[type] || '#6b7280';
}

function getEventTypeVariant(type) {
  const variants = {
    'Meeting': 'primary',
    'Call': 'success',
    'Email': 'info',
    'Task': 'warning',
    'Other': 'gray',
  };
  return variants[type] || 'gray';
}

export default CalendarPage;
