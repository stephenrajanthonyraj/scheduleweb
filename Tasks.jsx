//pages/Tasks.jsx
/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useMemo, useState, useCallback } from "react";
import { Plus } from "lucide-react";
import { tasksApi, formatApiError } from "../api";
import TaskRow from "../components/TaskRow";
import TaskModal from "../components/TaskModal";
import { toast } from "sonner";

const FILTERS = [
  { v: "all", l: "All" },
  { v: "open", l: "Open" },
  { v: "done", l: "Completed" },
];

const PRIORITY_ORDER = { urgent: 0, high: 1, medium: 2, low: 3 };

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("open");
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadTasks = useCallback(async () => {
    try {
      const { data } = await tasksApi.list();
      setTasks(data || []);
    } catch (e) {
      toast.error(formatApiError(e.response?.data?.detail) || e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    const interval = setInterval(loadTasks, 30000);
    return () => clearInterval(interval);
  }, [loadTasks]);

  const toggleTask = useCallback(
    async (task) => {
      try {
        await tasksApi.patch(task.id, { completed: !task.completed });
        loadTasks();
      } catch (e) {
        toast.error(formatApiError(e.response?.data?.detail) || e.message);
      }
    },
    [loadTasks]
  );

  const filteredTasks = useMemo(() => {
    let list = tasks;
    if (filter === "open") {
      list = list.filter((t) => !t.completed);
    } else if (filter === "done") {
      list = list.filter((t) => t.completed);
    }

    return [...list].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return (PRIORITY_ORDER[a.priority] ?? 9) - (PRIORITY_ORDER[b.priority] ?? 9);
    });
  }, [tasks, filter]);

  const handleNewTask = useCallback(() => {
    setEditing(null);
    setShow(true);
  }, []);

  const handleEditTask = useCallback((task) => {
    setEditing(task);
    setShow(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setShow(false);
    setEditing(null);
  }, []);

  const handleTaskSaved = useCallback(() => {
    loadTasks();
  }, [loadTasks]);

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
          <h1 className="page-title">Tasks</h1>
          <div className="page-sub">
            Triage by priority — urgent first, always.
          </div>
        </div>
        <button
          className="btn btn-primary"
          data-testid="tasks-add-btn"
          onClick={handleNewTask}
          // disabled={loading}
          aria-label="Add a new task"
        >
          <Plus size={14} style={{ marginRight: 4 }} /> New task
        </button>
      </div>

      <div className="content">
        <div
          className="view-toggle mb-3"
          data-testid="tasks-filter"
        >
          {FILTERS.map((f) => (
            <button
              key={f.v}
              className={filter === f.v ? "active" : ""}
              data-testid={`tasks-filter-${f.v}`}
              onClick={() => setFilter(f.v)}
              disabled={loading}
            >
              {f.l}
              {loading && (
                <span
                  className="spinner-border spinner-border-sm ms-1"
                  role="status"
                  aria-hidden="true"
                />
              )}
            </button>
          ))}
        </div>

        <div
          className="pcard-flat"
          data-testid="tasks-list"
        >
          {filteredTasks.length === 0 ? (
            <div className="empty-state">
              <h4>
                {filter === "done"
                  ? "Nothing completed yet"
                  : "All clear"}
              </h4>
              <p>
                {filter === "done"
                  ? "Finish a task to see it here."
                  : "Add a task to get started."}
              </p>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                onToggle={toggleTask}
                onEdit={handleEditTask}
              />
            ))
          )}
        </div>
      </div>

      <TaskModal
        key={editing?.id ?? "new"}
        show={show}
        onHide={handleCloseModal}
        task={editing}
        onSaved={handleTaskSaved}
      />
    </div>
  );
}