// pages/Dashboard.jsx
import { useEffect, useState, useMemo, useCallback } from "react";
import {
  Plus,
  CalendarClock,
  TrendingUp,
  CheckSquare,
  Flame,
} from "lucide-react";
import {
  eventsApi,
  tasksApi,
  progressApi,
  formatApiError,
} from "../api";
import { useAuth } from "../context/AuthContext";
import EventModal from "../components/EventModal";
import TaskModal from "../components/TaskModal";
import TaskRow from "../components/TaskRow";
import { toast } from "sonner";


export default function Dashboard() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [showEvent, setShowEvent] = useState(false);
  const [showTask, setShowTask] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const now = new Date();
      const end = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
      const [ev, tk, pr] = await Promise.all([
        eventsApi.list({ start: now.toISOString(), end: end.toISOString() }),
        tasksApi.list(),
        progressApi.get(),
      ]);

      setEvents(Array.isArray(ev.data) ? ev.data : []);
      setTasks(Array.isArray(tk.data) ? tk.data : []);
      setStats(pr.data || null);
    } catch (e) {
      toast.error(formatApiError(e.response?.data?.detail) || e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      load();
  }, [user, load]);

  useEffect(() => {
    if (!user) return; // skip auto‑refresh while explicitly loading
    // const timer = setTimeout(load, 0);
    const interval = setInterval (() => {
      load();
    }, 5 * 60 * 1000);
    return () => {
      // clearTimeout(timer);
      clearInterval(interval);
    };
  }, [load, user]);

  const toggleTask = useCallback(
    async (t) => {
      try {
        await tasksApi.patch(t.id, { completed: !t.completed });
        load();
      } catch (e) {
        toast.error(formatApiError(e.response?.data?.detail) || e.message);
      }
    },
    [load]
  );

//   const [tk] = await Promise.all([
//   eventsApi.list(...),
//   tasksApi.list(), // → /api/tasks 401
// ]);

  const todayEvents = useMemo(() => {
    if (!Array.isArray(events)) return [];
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    const tn = new Date(t.getTime() + 86400000);
    return events.filter((e) => {
      const s = new Date(e.start_time);
      return s >= t && s < tn;
    });
  }, [events]);

  const upcomingEvents = useMemo(() => {
    if (!Array.isArray(events)) return [];
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    const tn = new Date(t.getTime() + 86400000);
    return events.filter((e) => new Date(e.start_time) >= tn).slice(0, 5);
  }, [events]);

  const openTasks = useMemo(() => tasks.filter((t) => !t.completed).slice(0, 5), [tasks]);

  const today = useMemo(
    () =>
      new Date().toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
      }),
    []  
  );

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return "morning";
    if (h < 18) return "afternoon";
    return "evening";
  }, []);

  const handleNewTask = useCallback(() => {
    setEditingTask(null);
    setShowTask(true);
  }, []);

  const handleNewEvent = useCallback(() => {
    setEditingEvent(null);
    setShowEvent(true);
  }, []);

  const handleEditEvent = useCallback((event) => {
    setEditingEvent(event);
    setShowEvent(true);
  }, []);

  const handleEditTask = useCallback((task) => {
    setEditingTask(task);
    setShowTask(true);
  }, []);

  const handleCloseEvent = useCallback(() => {
    setShowEvent(false);
    setEditingEvent(null);
  }, []);

  const handleCloseTask = useCallback(() => {
    setShowTask(false);
    setEditingTask(null);
  }, []);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="topbar">
        <div>
          <h1 className="page-title">
            Good {greeting},{" "}
            {(user?.name || "").split(" ")[0] || "there"}.
          </h1>
          <div className="page-sub">{today}</div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            className="btn btn-ghost"
            onClick={handleNewTask}
            data-testid="quick-new-task-btn"
            disabled={loading}
            aria-label="Add a new task"
          >
            <Plus size={14} style={{ marginRight: 4 }} /> Task
          </button>
          <button
            className="btn btn-primary"
            onClick={handleNewEvent}
            data-testid="quick-new-event-btn"
            disabled={loading}
            aria-label="Add a new event"
          >
            <Plus size={14} style={{ marginRight: 4 }} /> New event
          </button>
        </div>
      </div>

      <div className="content">
        <div className="row g-3 mb-4">
          <StatCard
            label="Today's events"
            value={todayEvents.length}
            hint={`${upcomingEvents.length} upcoming`}
            accent="var(--terra)"
            icon={CalendarClock}
          />
          <StatCard
            label="Open tasks"
            value={stats?.tasks?.pending ?? 0}
            hint={`${stats?.tasks?.completed ?? 0} completed`}
            accent="var(--amber)"
            icon={CheckSquare}
          />
          <StatCard
            label="Completion rate"
            value={`${stats?.tasks?.completion_rate ?? 0}%`}
            hint="all‑time"
            accent="var(--forest)"
            icon={TrendingUp}
          />
          <StatCard
            label="Streak"
            value={`${stats?.streak ?? 0}d`}
            hint="days in a row"
            accent="var(--rose)"
            icon={Flame}
          />
        </div>

        <div className="row g-3">
          <div className="col-lg-7">
            <div className="pcard" data-testid="today-events-card">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h3 className="font-display m-0" style={{ fontSize: 22 }}>
                  Today
                </h3>
                <span className="chip">{todayEvents.length} events</span>
              </div>

              {todayEvents.length === 0 ? (
                <div className="empty-state">
                  <h4>Nothing scheduled</h4>
                  <p>Your day is yours. Add something worth remembering.</p>
                </div>
              ) : (
                <div role="list">
                  {todayEvents.map((e) => (
                    <div
                      key={e.id}
                      onClick={() => handleEditEvent(e)}
                      className="d-flex gap-3 align-items-start p-3 mb-2"
                      style={{
                        border: "1px solid var(--line)",
                        borderRadius: 12,
                        cursor: "pointer",
                        borderLeft: `4px solid ${e.color}`,
                      }}
                      data-testid={`today-event-${e.id}`}
                      role="listitem"
                      tabIndex={0}
                      onKeyDown={(ev) => {
                        if (ev.key === "Enter" || ev.key === " ") {
                          ev.preventDefault();
                          handleEditEvent(e);
                        }
                      }}
                    >
                      <div style={{ minWidth: 72 }}>
                        <div
                          style={{
                            fontWeight: 700,
                            color: "var(--ink)",
                          }}
                        >
                          {new Date(e.start_time).toLocaleTimeString(undefined, {
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </div>
                        <div
                          style={{
                            fontSize: 12,
                            color: "var(--muted)",
                          }}
                        >
                          to{" "}
                          {new Date(e.end_time).toLocaleTimeString(undefined, {
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600 }}>{e.title}</div>
                        <div
                          style={{
                            fontSize: 13,
                            color: "var(--muted)",
                          }}
                        >
                          {e.category}
                          {e.location ? ` · ${e.location}` : ""}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pcard mt-3" data-testid="upcoming-card">
              <h3 className="font-display m-0 mb-3" style={{ fontSize: 22 }}>
                Next up
              </h3>
              {upcomingEvents.length === 0 ? (
                <div className="empty-state">
                  <p>Clear skies ahead.</p>
                </div>
              ) : (
                <div role="list">
                  {upcomingEvents.map((e) => (
                    <div
                      key={e.id}
                      onClick={() => handleEditEvent(e)}
                      className="d-flex justify-content-between align-items-center py-2"
                      style={{
                        borderBottom: "1px solid var(--line)",
                        cursor: "pointer",
                      }}
                      role="listitem"
                      tabIndex={0}
                      onKeyDown={(ev) => {
                        if (ev.key === "Enter" || ev.key === " ") {
                          ev.preventDefault();
                          handleEditEvent(e);
                        }
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600 }}>{e.title}</div>
                        <div
                          style={{
                            fontSize: 12,
                            color: "var(--muted)",
                          }}
                        >
                          {new Date(e.start_time).toLocaleString(undefined, {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                      <span
                        className="chip"
                        style={{
                          background: `${e.color}22`,
                          color: e.color,
                        }}
                      >
                        {e.category}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="col-lg-5">
            <div className="pcard" data-testid="tasks-card">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h3 className="font-display m-0" style={{ fontSize: 22 }}>
                  Priority tasks
                </h3>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={handleNewTask}
                  data-testid="dashboard-add-task-btn"
                  disabled={loading}
                  aria-label="Add a new task"
                >
                  <Plus size={13} />
                </button>
              </div>
              {openTasks.length === 0 ? (
                <div className="empty-state">
                  <h4>Inbox zero</h4>
                  <p>All caught up.</p>
                </div>
              ) : (
                <div role="list">
                  {openTasks.map((t) => (
                    <TaskRow
                      key={t.id}
                      task={t}
                      onToggle={toggleTask}
                      onEdit={handleEditTask}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <EventModal
        show={showEvent}
        onHide={handleCloseEvent}
        event={editingEvent}
        onSaved={load}
      />
      <TaskModal
        show={showTask}
        onHide={handleCloseTask}
        task={editingTask}
        onSaved={load}
      />
    </div>
  );
}

// Keep this inline or move to components/StatCard.jsx
function StatCard({ label, value, hint, accent, icon: Icon }) {
  return (
    <div className="col-sm-6 col-lg-3">
      <div
        className="stat-card"
        data-testid={`stat-${label.toLowerCase().replace(/\s+/g, "-")}`}
      >
        <div className="stat-accent" style={{ background: accent }} />
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <div>
            <div className="stat-label">{label}</div>
            <div className="stat-value">{value}</div>
            <div className="stat-hint">{hint}</div>
          </div>
          <div style={{ color: accent, opacity: 0.9 }}>
            <Icon size={22} aria-hidden />
          </div>
        </div>
      </div>
    </div>
  );
}