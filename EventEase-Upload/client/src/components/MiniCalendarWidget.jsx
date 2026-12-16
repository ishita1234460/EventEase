import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatEventDate, getCategoryStyle } from '../utils/formatters';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export default function MiniCalendarWidget({
  events = [],
  title = 'Event Calendar',
  onAddEventOnDate,
  onRegisterEvent,
}) {
  const initialDate = useMemo(() => {
    const upcoming = events.find((e) => e.status === 'upcoming');
    return upcoming ? new Date(upcoming.date) : new Date('2026-12-18T10:00:00Z');
  }, [events]);

  const [viewMonth, setViewMonth] = useState(() => ({
    year: initialDate.getFullYear(),
    month: initialDate.getMonth(),
  }));

  const [selectedDayKey, setSelectedDayKey] = useState(null);

  const eventDatesMap = useMemo(() => {
    const map = {};
    events.forEach((ev) => {
      if (!ev.date) return;
      const d = new Date(ev.date);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      if (!map[key]) map[key] = [];
      map[key].push(ev);
    });
    return map;
  }, [events]);

  const { year, month } = viewMonth;
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = new Date(year, month, 1).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });

  const shiftMonth = (delta) => {
    const next = new Date(year, month + delta, 1);
    setViewMonth({ year: next.getFullYear(), month: next.getMonth() });
    setSelectedDayKey(null);
  };

  const selectedIsoDate = useMemo(() => {
    if (!selectedDayKey) return `${year}-${String(month + 1).padStart(2, '0')}-15`;
    const [y, m, d] = selectedDayKey.split('-').map(Number);
    return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }, [selectedDayKey, year, month]);

  const selectedEvents = useMemo(() => {
    if (selectedDayKey) {
      return eventDatesMap[selectedDayKey] || [];
    }
    return events
      .filter((ev) => {
        const d = new Date(ev.date);
        return d.getFullYear() === year && d.getMonth() === month;
      })
      .slice(0, 3);
  }, [selectedDayKey, eventDatesMap, events, year, month]);

  const blanks = Array.from({ length: firstWeekday });
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="vx-card rounded-4 p-4 h-100 d-flex flex-column">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div className="d-flex align-items-center gap-2">
          <span
            className="rounded-3 d-inline-flex align-items-center justify-content-center"
            style={{ width: 32, height: 32, background: '#EFF6FF', color: '#2563EB' }}
          >
            <i className="bi bi-calendar3"></i>
          </span>
          <h6 className="fw-bold mb-0">{title}</h6>
        </div>
        <div className="d-flex align-items-center gap-1">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            className="btn btn-sm btn-light rounded-circle"
            style={{ width: 28, height: 28, padding: 0 }}
            aria-label="Previous month"
          >
            <i className="bi bi-chevron-left small"></i>
          </button>
          <span className="small fw-bold px-2">{monthLabel}</span>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            className="btn btn-sm btn-light rounded-circle"
            style={{ width: 28, height: 28, padding: 0 }}
            aria-label="Next month"
          >
            <i className="bi bi-chevron-right small"></i>
          </button>
        </div>
      </div>

      <div className="vx-cal-grid mb-2">
        {WEEKDAYS.map((w) => (
          <div key={w} className="small text-muted fw-semibold py-1" style={{ fontSize: '0.72rem' }}>
            {w}
          </div>
        ))}
        {blanks.map((_, i) => (
          <div key={`b-${i}`}></div>
        ))}
        {days.map((day) => {
          const key = `${year}-${month}-${day}`;
          const dayEvents = eventDatesMap[key] || [];
          const hasEvent = dayEvents.length > 0;
          const isSelected = selectedDayKey === key;
          return (
            <button
              key={day}
              type="button"
              onClick={() => setSelectedDayKey(isSelected ? null : key)}
              className={`vx-cal-day ${hasEvent ? 'has-event' : ''} ${
                isSelected ? 'selected' : ''
              }`}
              title={hasEvent ? dayEvents.map((e) => e.title).join(', ') : `Day ${day}`}
            >
              {day}
            </button>
          );
        })}
      </div>

      <div className="d-flex justify-content-between align-items-center small text-muted mb-2 pt-2 border-top">
        <span>
          <span
            className="d-inline-block rounded-circle me-1"
            style={{ width: 8, height: 8, background: '#EC4899' }}
          ></span>
          {selectedDayKey ? `Events on ${selectedIsoDate}` : `Events in ${monthLabel}`}
        </span>
        {onAddEventOnDate && (
          <button
            type="button"
            onClick={() => onAddEventOnDate(selectedIsoDate)}
            className="btn btn-link btn-sm p-0 text-decoration-none fw-bold"
            style={{ color: '#2563EB', fontSize: '0.76rem' }}
          >
            + Schedule
          </button>
        )}
      </div>

      <div className="d-flex flex-column gap-2 flex-grow-1">
        {selectedEvents.length === 0 ? (
          <div className="small text-muted text-center py-3 bg-light rounded-3">
            No events scheduled on this date.
            {onAddEventOnDate && (
              <div className="mt-2">
                <button
                  type="button"
                  onClick={() => onAddEventOnDate(selectedIsoDate)}
                  className="btn btn-sm btn-outline-primary rounded-pill px-3"
                >
                  + Add Event on {selectedIsoDate}
                </button>
              </div>
            )}
          </div>
        ) : (
          selectedEvents.map((ev) => {
            const cat = getCategoryStyle(ev.category);
            return (
              <div
                key={ev._id}
                className="d-flex align-items-center justify-content-between gap-2 p-2 rounded-3"
                style={{ background: '#F8F7FD', border: '1px solid #ECE9F6' }}
              >
                <Link
                  to={`/events/${ev._id}`}
                  className="d-flex align-items-center gap-2 text-decoration-none overflow-hidden flex-grow-1"
                >
                  <img
                    src={ev.image}
                    alt={ev.title}
                    className="rounded-3 object-fit-cover flex-shrink-0"
                    style={{ width: 42, height: 42 }}
                  />
                  <div className="overflow-hidden">
                    <div className="fw-bold small text-dark text-truncate">{ev.title}</div>
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                      <span style={{ color: cat.color }}>{ev.category}</span> • {formatEventDate(ev.date)}
                    </div>
                  </div>
                </Link>
                {onRegisterEvent ? (
                  <button
                    type="button"
                    onClick={() => onRegisterEvent(ev)}
                    className="btn btn-sm btn-primary rounded-pill px-2 py-1 flex-shrink-0"
                    style={{ fontSize: '0.72rem' }}
                  >
                    Join
                  </button>
                ) : (
                  <Link
                    to={`/events/${ev._id}`}
                    className="btn btn-sm btn-light rounded-circle flex-shrink-0"
                    style={{ width: 28, height: 28, padding: 0, lineHeight: '26px' }}
                  >
                    <i className="bi bi-chevron-right small"></i>
                  </Link>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
