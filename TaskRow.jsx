// components/TaskRows.jsx
import { Check, Calendar as CalIcon } from "lucide-react";

export default function TaskRow({ task, onToggle, onEdit }) {
  const due = task.due_date ? new Date(task.due_date) : null;
  const isOverdue = due && !task.completed && due < new Date();

  const displayTime = due
    ? due.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", hour12: true })
    : null;

  return (
    <div
      className={`task-row ${task.completed ? "done" : ""}`}
      data-testid={`task-row-${task.id}`}
    >
      {/* Toggle button (checkbox) */}
      <button
        className={`check-circle ${task.completed ? "checked" : ""}`}
        onClick={() => onToggle(task)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggle(task);
          }
        }}
        aria-label={task.completed ? "Mark as incomplete" : "Mark as complete"}
        type="button"
        tabIndex={0}
        data-testid={`task-toggle-${task.id}`}
      >
        {task.completed && <Check size={13} strokeWidth={3} aria-hidden />}
      </button>

      {/* Clickable row area */}
      <div
        style={{ flex: 1, minWidth: 0, cursor: "pointer" }}
        onClick={() => onEdit(task)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onEdit(task);
          }
        }}
      >
        <div className="task-title">{task.title}</div>
        {task.description && <div className="task-desc">{task.description}</div>}

        <div className="task-meta">
          <span className={`priority-badge priority-${task.priority}`}>
            {task.priority[0].toUpperCase() + task.priority.slice(1)}
          </span>

          {/* Conditionally show non-default category */}
          {task.category && task.category !== "general" && (
            <span className="chip">{task.category}</span>
          )}

          {/* Due date chip */}
          {due && (
            <span
              className="chip"
              style={{
                color: isOverdue ? "#a63a3a" : undefined,
                background: isOverdue ? "#fde4e4" : undefined,
              }}
            >
              <CalIcon size={11} aria-hidden />
              {due.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
              {displayTime && ` ${displayTime}`}
              {isOverdue && " · overdue"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}