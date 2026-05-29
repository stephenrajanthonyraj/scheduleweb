// components/TaskModal.jsx
import { Modal, Button } from "react-bootstrap";
import { useState, useCallback } from "react";
import { toast } from "sonner";
import { tasksApi, formatApiError } from "../api";

const PRIORITIES = ["low", "medium", "high", "urgent"];

function toLocalInput(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function createInitialState(task) {
  if (task) {
    return {
      title: task.title || "",
      description: task.description || "",
      priority: task.priority || "medium",
      category: task.category || "general",
      due_date: task.due_date ? toLocalInput(task.due_date) : "",
    };
  }
  return {
    title: "",
    description: "",
    priority: "medium",
    category: "general",
    due_date: "",
  };
}

export default function TaskModal({ show, onHide, task, onSaved }) {
  const isEdit = !!task;
  const [form, setForm] = useState(() => createInitialState(task));
  const [saving, setSaving] = useState(false);

  const handleModalShow = useCallback(() => {
    setForm(createInitialState(task));
  }, [task]);

  const updateForm = useCallback((updates) => {
    setForm((prev) => ({ ...prev, ...updates }));
  }, []);

  const save = useCallback(async () => {
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        due_date: form.due_date ? new Date(form.due_date).toISOString() : null,
      };

      if (isEdit) {
        await tasksApi.update(task.id, payload); // or patch if your API is partial‑only
      } else {
        await tasksApi.create(payload);
      }

      toast.success(isEdit ? "Task updated" : "Task created");
      onHide();
      onSaved?.();
    } catch (e) {
      toast.error(formatApiError(e.response?.data?.detail) || e.message);
    } finally {
      setSaving(false);
    }
  }, [form, isEdit, task, onHide, onSaved]);

  const remove = useCallback(async () => {
    if (!isEdit || !task?.id) return;
    if (!window.confirm("Delete this task?")) return;

    try {
      await tasksApi.remove(task.id);
      toast.success("Task deleted");
      onHide();
      onSaved?.();
    } catch (e) {
      toast.error(formatApiError(e.response?.data?.detail) || e.message);
    }
  }, [isEdit, task, onHide, onSaved]);

  if (!show) return null;

  return (
    <Modal
      show={show}
      onHide={onHide}
      onShow={handleModalShow}
      centered
      data-testid="task-modal"
    >
      <Modal.Header closeButton>
        <Modal.Title>{isEdit ? "Edit task" : "New task"}</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <div className="mb-3">
          <label className="form-label">Title</label>
          <input
            className="form-control"
            value={form.title}
            autoFocus
            data-testid="task-title-input"
            onChange={(e) => updateForm({ title: e.target.value })}
            placeholder="Write the report"
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Details</label>
          <textarea
            className="form-control"
            rows={2}
            value={form.description}
            data-testid="task-description-input"
            onChange={(e) => updateForm({ description: e.target.value })}
          />
        </div>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Priority</label>
            <select
              className="form-select"
              value={form.priority}
              data-testid="task-priority-select"
              onChange={(e) => updateForm({ priority: e.target.value })}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p[0].toUpperCase() + p.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label">Category</label>
            <input
              className="form-control"
              value={form.category}
              data-testid="task-category-input"
              onChange={(e) => updateForm({ category: e.target.value })}
            />
          </div>
          <div className="col-12">
            <label className="form-label">Due (optional)</label>
            <input
              type="datetime-local"
              className="form-control"
              value={form.due_date}
              data-testid="task-due-input"
              onChange={(e) => updateForm({ due_date: e.target.value })}
            />
          </div>
        </div>
      </Modal.Body>

      {/* // Add key to reset state when task changes
      <TaskModal
        key={task?.id ?? 'new'}
        show={show}
        onHide={onHide}
        task={task}
        onSaved={onSaved}
        /> */}

      <Modal.Footer>
        {isEdit && (
          <Button
            variant="outline-danger"
            className="me-auto btn-danger-soft"
            onClick={remove}
            data-testid="task-delete-btn"
            disabled={saving}
          >
            Delete
          </Button>
        )}
        <Button
          variant="light"
          className="btn-ghost"
          onClick={onHide}
          data-testid="task-cancel-btn"
          disabled={saving}
        >
          Cancel
        </Button>
        <Button
          variant="primary"
          className="btn-primary"
          onClick={save}
          disabled={saving}
          data-testid="task-save-btn"
        >
          {saving ? "Saving…" : isEdit ? "Save" : "Create task"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}