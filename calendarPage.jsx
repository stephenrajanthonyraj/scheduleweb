/* eslint-disable react-hooks/set-state-in-effect */
// pages/CalendarPage.jsx
import { useEffect, useMemo, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { eventsApi } from "../api";
import EventModal from "../components/EventModal";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function startOfMonthGrid(date) {
  const y = date.getFullYear();
  const m = date.getMonth();
  const first = new Date(y, m, 1);
  const start = new Date(first);
  start.setDate(first.getDate() - first.getDay());
  return start;
}

export default function CalendarPage() {
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d;
  });

  const [events, setEvents] = useState([]);
  const [showEvent, setShowEvent] = useState(false);
  const [editing, setEditing] = useState(null);
  const [initialDate, setInitialDate] = useState(null);
  const [loading, setLoading] = useState(false);

  const monthLabel = cursor.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  const cells = useMemo(() => {
    const start = startOfMonthGrid(cursor);
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [cursor]);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const start = startOfMonthGrid(cursor);
      const end = new Date(start);
      end.setDate(end.getDate() + 42);
      const { data } = await eventsApi.list({
        start: start.toISOString(),
        end: end.toISOString(),
      });
      setEvents(data);
    } catch (error) {
      console.error("Failed to load events:", error);
    } finally {
      setLoading(false);
    }
  }, [cursor]);

  useEffect(() => {
  load();
}, [load]); 

  const eventsByDate = useMemo(() => {
    const map = {};
    for (const e of events) {
      const d = new Date(e.start_time);
      d.setHours(0, 0, 0, 0);
      const key = d.toISOString();
      (map[key] ??= []).push(e);
    }
    return map;
  }, [events]);

  const today = useMemo(() => {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return t;
  }, []);

  const isSameDay = useCallback((a, b) => {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }, []);

  const goPrev = useCallback(() => {
    const d = new Date(cursor);
    d.setMonth(d.getMonth() - 1);
    setCursor(d);
  }, [cursor]);

  const goNext = useCallback(() => {
    const d = new Date(cursor);
    d.setMonth(d.getMonth() + 1);
    setCursor(d);
  }, [cursor]);

  const goToday = useCallback(() => {
    const d = new Date();
    d.setDate(1);
    setCursor(d);
  }, []);

  const handleAddEvent = useCallback(() => {
    setEditing(null);
    setInitialDate(null);
    setShowEvent(true);
  }, []);

  const handleDayClick = useCallback((date) => {
    setEditing(null);
    setInitialDate(date.toISOString());
    setShowEvent(true);
  }, []);

  const handleEventClick = useCallback((event) => {
    setEditing(event);
    setShowEvent(true);
  }, []);

  const handleModalClose = useCallback(() => {
    setShowEvent(false);
    setEditing(null);
    setInitialDate(null);
  }, []);

  const handleEventSaved = useCallback(() => {
    load();
  }, [load]);

  return (
    <div>
      <div className="topbar">
        <div>
          <h1 className="page-title">Calendar</h1>
          <div className="page-sub">Plan your month with intention</div>
        </div>
        <div className="d-flex gap-2 align-items-center">
          <button
            className="btn btn-ghost"
            data-testid="cal-prev"
            onClick={goPrev}
            disabled={loading}
          >
            <ChevronLeft size={15} />
          </button>
          <div
            style={{
              minWidth: 180,
              textAlign: "center",
              fontWeight: 600,
            }}
            data-testid="cal-month-label"
          >
            {monthLabel}
          </div>
          <button
            className="btn btn-ghost"
            data-testid="cal-next"
            onClick={goNext}
            disabled={loading}
          >
            <ChevronRight size={15} />
          </button>
          <button
            className="btn btn-ghost"
            data-testid="cal-today"
            onClick={goToday}
            disabled={loading}
          >
            Today
          </button>
          <button
            className="btn btn-primary"
            data-testid="cal-add-event"
            onClick={handleAddEvent}
            disabled={loading}
          >
            <Plus size={14} style={{ marginRight: 4 }} /> New event
          </button>
        </div>
      </div>

      <div className="content">
        <div className="pcard" data-testid="calendar-grid-card">
          <div className="cal-grid">
            {DAYS.map((d) => (
              <div key={d} className="cal-head">
                {d}
              </div>
            ))}
            {cells.map((d, idx) => {
              const dateKey = new Date(d);
              dateKey.setHours(0, 0, 0, 0);
              const dayEvents = eventsByDate[dateKey.toISOString()] || [];
              const muted = d.getMonth() !== cursor.getMonth();
              const isToday = isSameDay(d, today);

              return (
                <div
                  key={idx}
                  className={`cal-cell ${muted ? "muted" : ""} ${isToday ? "today" : ""}`}
                  data-testid={`cal-cell-${d.toISOString().slice(0, 10)}`}
                  onClick={() => handleDayClick(d)}
                >
                  <div className="cal-day-num">{d.getDate()}</div>
                  {dayEvents.slice(0, 3).map((e) => (
                    <div
                      key={e.id}
                      className="cal-event"
                      style={{
                        background: `${e.color}2a`,
                        color: e.color,
                        borderLeftColor: e.color,
                      }}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        handleEventClick(e);
                      }}
                      data-testid={`cal-event-${e.id}`}
                    >
                      {new Date(e.start_time).toLocaleTimeString(undefined, {
                        hour: "numeric",
                        minute: "2-digit",
                      })}{" "}
                      {e.title}
                    </div>
                  ))}
                  {dayEvents.length > 3 && (
                    <div className="cal-more">+{dayEvents.length - 3} more</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <EventModal
        show={showEvent}
        onHide={handleModalClose}
        event={editing}
        initialDate={initialDate}
        onSaved={handleEventSaved}
      />
    </div>
  );
}