import { useEffect, useState } from "react";
import { CalendarDays, ListTodo, Pencil, Plus, Search, Trash2 } from "lucide-react";
import api from "../api/client";
import TaskForm from "../components/TaskForm";
import { PRIORITY_BADGE, formatDueDate, isTaskOverdue } from "../utils/taskHelpers";

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  async function fetchTasks(targetPage = page) {
    try {
      const { data } = await api.get("/tasks", {
        params: {
          search: search || undefined,
          status: status || undefined,
          priority: priority || undefined,
          category: category || undefined,
          overdue: overdueOnly ? "true" : undefined,
          sort,
          page: targetPage,
          limit: 10
        }
      });

      setTasks(data.tasks);
      if (data.pagination) setPagination(data.pagination);
      setError("");
    } catch {
      setError("Could not load tasks. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => fetchTasks(page), 200);
    return () => clearTimeout(timer);
  }, [search, status, priority, category, overdueOnly, sort, page]);

  function clearFilters() {
    setSearch("");
    setStatus("");
    setPriority("");
    setCategory("");
    setOverdueOnly(false);
    setSort("newest");
    setPage(1);
  }

  async function handleSaveTask(payload) {
    if (editingTask) {
      await api.patch(`/tasks/${editingTask._id}`, payload);
      setFeedback("Task updated.");
    } else {
      await api.post("/tasks", payload);
      setFeedback("Task created.");
    }
    setEditingTask(null);
    await fetchTasks(page);
  }

  async function handleDeleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;

    try {
      await api.delete(`/tasks/${task._id}`);
      setFeedback("Task deleted.");
      const nextPage = tasks.length === 1 && page > 1 ? page - 1 : page;
      setPage(nextPage);
      await fetchTasks(nextPage);
    } catch {
      setError("Unable to delete this task.");
    }
  }

  async function handleStatusChange(task, nextStatus) {
    try {
      await api.patch(`/tasks/${task._id}`, { status: nextStatus });
      setFeedback(`Updated "${task.title}" to ${nextStatus}.`);
      await fetchTasks(page);
    } catch {
      setError("Unable to update task status.");
    }
  }

  const hasFilters = Boolean(search || status || priority || category || overdueOnly);

  return (
    <div>
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">My tasks</h1>
          <p className="text-secondary small mb-0">Create, search, filter, and update your tasks.</p>
        </div>
        <button
          className="btn btn-primary d-inline-flex align-items-center gap-2 align-self-start"
          onClick={() => {
            setEditingTask(null);
            setModalOpen(true);
          }}
        >
          <Plus size={18} /> New task
        </button>
      </div>

      {feedback && (
        <div className="alert alert-success alert-dismissible fade show py-2 small">
          {feedback}
          <button type="button" className="btn-close btn-sm" onClick={() => setFeedback("")} />
        </div>
      )}

      {error && <div className="alert alert-danger py-2 small">{error}</div>}

      <div className="card border-0 shadow-sm">
        <div className="card-body border-bottom">
          <div className="row g-2 align-items-center">
            <div className="col-12 col-lg-4">
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-white text-secondary">
                  <Search size={15} />
                </span>
                <input
                  className="form-control"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search tasks…"
                />
              </div>
            </div>

            <div className="col-6 col-md-3 col-lg-2">
              <select
                className="form-select form-select-sm"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All statuses</option>
                <option value="pending">Pending</option>
                <option value="in-progress">In progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div className="col-6 col-md-3 col-lg-2">
              <select
                className="form-select form-select-sm"
                value={priority}
                onChange={(e) => {
                  setPriority(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All priorities</option>
                <option value="low">Low priority</option>
                <option value="medium">Medium priority</option>
                <option value="high">High priority</option>
              </select>
            </div>

            <div className="col-6 col-md-3 col-lg-2">
              <select
                className="form-select form-select-sm"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All categories</option>
                <option value="general">General</option>
                <option value="work">Work</option>
                <option value="personal">Personal</option>
                <option value="study">Study</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="col-6 col-md-3 col-lg-2">
              <select
                className="form-select form-select-sm"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
              >
                <option value="newest">Sort: Newest</option>
                <option value="oldest">Sort: Oldest</option>
                <option value="dueDate">Sort: Due date</option>
                <option value="priority">Sort: Priority</option>
                <option value="title">Sort: Title</option>
              </select>
            </div>
          </div>

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
            <div className="form-check form-switch mb-0">
              <input
                className="form-check-input"
                type="checkbox"
                id="overdue-only-switch"
                checked={overdueOnly}
                onChange={(e) => {
                  setOverdueOnly(e.target.checked);
                  setPage(1);
                }}
              />
              <label className="form-check-label small" htmlFor="overdue-only-switch">
                Overdue only
              </label>
            </div>

            <div className="d-flex align-items-center gap-2 small text-secondary">
              <span>{pagination.total} task{pagination.total === 1 ? "" : "s"}</span>
              {hasFilters && (
                <button type="button" className="btn btn-link btn-sm p-0" onClick={clearFilters}>
                  Clear filters
                </button>
              )}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="card-body text-center py-5 text-secondary">Loading tasks…</div>
        ) : tasks.length ? (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th style={{ width: "44px" }} />
                  <th>Task</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th style={{ width: "150px" }}>Status</th>
                  <th>Due date</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => {
                  const overdue = isTaskOverdue(task);
                  const isDone = task.status === "completed";

                  return (
                    <tr key={task._id}>
                      <td>
                        <button
                          type="button"
                          className={`btn btn-sm rounded-circle p-0 task-toggle-btn ${
                            isDone ? "btn-success" : "btn-outline-secondary"
                          }`}
                          title="Toggle completion"
                          onClick={() => handleStatusChange(task, isDone ? "pending" : "completed")}
                        >
                          {isDone ? "✓" : ""}
                        </button>
                      </td>
                      <td>
                        <div className={`fw-semibold ${isDone ? "text-decoration-line-through text-secondary" : ""}`}>
                          {task.title}
                        </div>
                        {task.description && (
                          <div className="small text-secondary text-truncate" style={{ maxWidth: "340px" }}>
                            {task.description}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className="badge text-bg-light border text-capitalize">
                          {task.category || "general"}
                        </span>
                      </td>
                      <td>
                        <span className={`badge text-capitalize ${PRIORITY_BADGE[task.priority] || "text-bg-secondary"}`}>
                          {task.priority}
                        </span>
                      </td>
                      <td>
                        <select
                          className="form-select form-select-sm"
                          value={task.status}
                          onChange={(e) => handleStatusChange(task, e.target.value)}
                        >
                          <option value="pending">Pending</option>
                          <option value="in-progress">In progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </td>
                      <td>
                        <span className={`small d-inline-flex align-items-center gap-1 ${overdue ? "text-danger fw-semibold" : "text-secondary"}`}>
                          {task.dueDate && <CalendarDays size={13} />}
                          {formatDueDate(task.dueDate)}
                        </span>
                        {overdue && <span className="badge bg-danger-subtle text-danger ms-1">Overdue</span>}
                      </td>
                      <td className="text-end text-nowrap">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary me-1"
                          onClick={() => {
                            setEditingTask(task);
                            setModalOpen(true);
                          }}
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDeleteTask(task)}
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card-body text-center py-5 text-secondary">
            <ListTodo size={28} className="mb-2" />
            <div className="fw-semibold text-dark">No matching tasks</div>
            <div className="small">Try changing your filters or create a new task.</div>
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="card-footer bg-white d-flex justify-content-between align-items-center py-3">
            <small className="text-secondary">
              Page {pagination.page} of {pagination.totalPages}
            </small>
            <ul className="pagination pagination-sm mb-0">
              <li className={`page-item ${page <= 1 ? "disabled" : ""}`}>
                <button className="page-link" onClick={() => setPage((p) => Math.max(1, p - 1))}>
                  Previous
                </button>
              </li>
              <li className={`page-item ${page >= pagination.totalPages ? "disabled" : ""}`}>
                <button className="page-link" onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}>
                  Next
                </button>
              </li>
            </ul>
          </div>
        )}
      </div>

      <TaskForm
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        task={editingTask}
      />
    </div>
  );
}
