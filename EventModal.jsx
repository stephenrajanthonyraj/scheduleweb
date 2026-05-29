// components/EventModal.jsx
import { Modal, Button } from "react-bootstrap";
import { useState, useCallback } from "react";
import { toast } from "sonner";
import { eventsApi, formatApiError } from "../api";

const CATEGORIES = [
  { v: "work", c: "#b8543a" },
  { v: "personal", c: "#d9a566" },
  { v: "health", c: "#2d5f4e" },
  { v: "social", c: "#5a7da0" },
  { v: "other", c: "#7b6f66" },
];

function toLocalInput(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function createInitialState(event, initialDate) {
  if (event) {
    return {
      title: event.title,
      description: event.description || "",
      location: event.location || "",
      category: event.category || "personal",
      color: event.color || "#d9a566",
      reminder_minutes: event.reminder_minutes ?? 30,
      email_reminder: !!event.email_reminder,
      start_time: toLocalInput(event.start_time),
      end_time: toLocalInput(event.end_time),
    };
  } else {
    const base = new Date();
    if (initialDate) {
      const d = new Date(initialDate);
      base.setFullYear(d.getFullYear(), d.getMonth(), d.getDate());
      base.setHours(9, 0, 0, 0);
    } else {
      base.setMinutes(0, 0, 0);
      base.setHours(base.getHours() + 1);
    }
    const end = new Date(base.getTime() + 60 * 60 * 1000);
    return {
      title: "",
      description: "",
      location: "",
      category: "personal",
      color: "#d9a566",
      reminder_minutes: 30,
      email_reminder: false,
      start_time: toLocalInput(base.toISOString()),
      end_time: toLocalInput(end.toISOString()),
    };
  }
}

function EventForm({ show, event, onHide, onSaved, initialDate }) {
  const isEdit = !!event;
  const eventId = event?.id;
  const [form, setForm] = useState(() => createInitialState(event, initialDate));
  const [saving, setSaving] = useState(false);

  const updateForm = useCallback((updates) => {
    setForm((prev) => ({ ...prev, ...updates }));
  }, []);

  const save = useCallback(async () => {
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }
    const start = new Date(form.start_time);
    const end = new Date(form.end_time);
    if (end <= start) {
      toast.error("End time must be after start time");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        start_time: start.toISOString(),
        end_time: end.toISOString(),
        reminder_minutes: Number(form.reminder_minutes) || 0,
      };

      if (isEdit) {
        await eventsApi.update(eventId, payload);
      } else {
        await eventsApi.create(payload);
      }

      toast.success(isEdit ? "Event updated" : "Event created");
      onHide();
      onSaved?.();
    } catch (e) {
      toast.error(formatApiError(e.response?.data?.detail) || e.message);
    } finally {
      setSaving(false);
    }
  }, [form, isEdit, eventId, onHide, onSaved]);

  const remove = useCallback(async () => {
    if (!isEdit || !eventId) return;
    if (!window.confirm("Delete this event?")) return;

    try {
      await eventsApi.remove(eventId);
      toast.success("Event deleted");
      onHide();
      onSaved?.();
    } catch (e) {
      toast.error(formatApiError(e.response?.data?.detail) || e.message);
    }
  }, [isEdit, eventId, onHide, onSaved]);

  return (
    <Modal show={show} onHide={onHide} centered size="lg" data-testid="event-modal">
      <Modal.Header closeButton>
        <Modal.Title>{isEdit ? "Edit event" : "New event"}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="mb-3">
          <label className="form-label">Title</label>
          <input
            className="form-control"
            value={form.title}
            autoFocus
            data-testid="event-title-input"
            onChange={(e) => updateForm({ title: e.target.value })}
            placeholder="Morning run, design review…"
          />
        </div>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Starts</label>
            <input
              type="datetime-local"
              className="form-control"
              value={form.start_time}
              data-testid="event-start-input"
              onChange={(e) => updateForm({ start_time: e.target.value })}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Ends</label>
            <input
              type="datetime-local"
              className="form-control"
              value={form.end_time}
              data-testid="event-end-input"
              onChange={(e) => updateForm({ end_time: e.target.value })}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Category</label>
            <select
              className="form-select"
              value={form.category}
              data-testid="event-category-select"
              onChange={(e) => {
                const cat = CATEGORIES.find((c) => c.v === e.target.value);
                updateForm({
                  category: e.target.value,
                  color: cat?.c || form.color,
                });
              }}
            >
              {CATEGORIES.map((c) => (
                <option key={c.v} value={c.v}>
                  {c.v[0].toUpperCase() + c.v.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label">Location</label>
            <input
              className="form-control"
              value={form.location}
              data-testid="event-location-input"
              onChange={(e) => updateForm({ location: e.target.value })}
              placeholder="Optional"
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Remind me (minutes before)</label>
            <input
              type="number"
              min={0}
              max={1440}
              className="form-control"
              data-testid="event-reminder-input"
              value={form.reminder_minutes}
              onChange={(e) => updateForm({ reminder_minutes: e.target.value })}
            />
          </div>
          <div className="col-md-6 d-flex align-items-end">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="email-rem"
                data-testid="event-email-reminder-toggle"
                checked={form.email_reminder}
                onChange={(e) => updateForm({ email_reminder: e.target.checked })}
              />
              <label className="form-check-label" htmlFor="email-rem">
                Email reminder
              </label>
            </div>
          </div>
          <div className="col-12">
            <label className="form-label">Notes</label>
            <textarea
              className="form-control"
              rows={3}
              value={form.description}
              data-testid="event-description-input"
              onChange={(e) => updateForm({ description: e.target.value })}
              placeholder="Agenda, links, attendees…"
            />
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer>
        {isEdit && (
          <Button
            variant="outline-danger"
            className="me-auto btn-danger-soft"
            onClick={remove}
            data-testid="event-delete-btn"
            disabled={saving}
          >
            Delete
          </Button>
        )}
        <Button
          variant="light"
          className="btn-ghost"
          onClick={onHide}
          data-testid="event-cancel-btn"
          disabled={saving}
        >
          Cancel
        </Button>
        <Button
          variant="primary"
          className="btn-primary"
          onClick={save}
          disabled={saving}
          data-testid="event-save-btn"
        >
          {saving ? "Saving…" : isEdit ? "Save changes" : "Create event"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default function EventModal({ show, onHide, event, onSaved, initialDate }) {
  if (!show) return null;

  return (
    <EventForm
      key={event?.id ?? `new-${initialDate}`}
      show={show}
      event={event}
      initialDate={initialDate}
      onHide={onHide}
      onSaved={onSaved}
    />
  );
}