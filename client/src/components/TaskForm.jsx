import { useEffect, useState } from "react";

const EMPTY_FORM = {
  title: "",
  description: "",
  status: "pending",
  priority: "medium",
  category: "general",
  dueDate: ""
};

export default function TaskForm({ open, onClose, onSave, task }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (task) {
      setForm({
        ...EMPTY_FORM,
        ...task,
        dueDate: task.dueDate ? task.dueDate.slice(0, 10) : ""
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setError("");
  }, [task, open]);

  if (!open) return null;

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      await onSave({
        title: form.title,
        description: form.description,
        status: form.status,
        priority: form.priority,
        category: form.category,
        dueDate: form.dueDate || null
      });
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save task");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="modal-backdrop fade show" />
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        onMouseDown={(e) => e.target === e.currentTarget && !saving && onClose()}
      >
        <div className="modal-dialog modal-dialog-centered">
          <form className="modal-content border-0 shadow" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title fw-bold mb-0">
                {task ? "Edit task" : "Create task"}
              </h5>
              <button type="button" className="btn-close" disabled={saving} onClick={onClose} />
            </div>

            <div className="modal-body">
              {error && <div className="alert alert-danger py-2 small">{error}</div>}

              <div className="mb-3">
                <label className="form-label small fw-semibold" htmlFor="task-title">
                  Title
                </label>
                <input
                  id="task-title"
                  className="form-control"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  minLength="2"
                  maxLength="120"
                  required
                  placeholder="e.g. Prepare project presentation"
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold" htmlFor="task-description">
                  Description
                </label>
                <textarea
                  id="task-description"
                  className="form-control"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  maxLength="2000"
                  rows="3"
                  placeholder="Add notes or details…"
                />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-4">
                  <label className="form-label small fw-semibold" htmlFor="task-status">
                    Status
                  </label>
                  <select
                    id="task-status"
                    className="form-select"
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-semibold" htmlFor="task-priority">
                    Priority
                  </label>
                  <select
                    id="task-priority"
                    className="form-select"
                    name="priority"
                    value={form.priority}
                    onChange={handleChange}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-semibold" htmlFor="task-category">
                    Category
                  </label>
                  <select
                    id="task-category"
                    className="form-select"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                  >
                    <option value="general">General</option>
                    <option value="work">Work</option>
                    <option value="personal">Personal</option>
                    <option value="study">Study</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="form-label small fw-semibold" htmlFor="task-dueDate">
                  Due date
                </label>
                <input
                  id="task-dueDate"
                  className="form-control"
                  type="date"
                  name="dueDate"
                  value={form.dueDate}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-outline-secondary" disabled={saving} onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving…" : task ? "Save changes" : "Create task"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
