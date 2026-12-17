import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ListTodo,
  Plus
} from "lucide-react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import TaskForm from "../components/TaskForm";
import {
  PRIORITY_BADGE,
  STATUS_BADGE,
  formatDueDate,
  isTaskOverdue
} from "../utils/taskHelpers";

const INITIAL_STATS = {
  total: 0,
  completed: 0,
  pending: 0,
  inProgress: 0,
  overdue: 0,
  dueSoon: 0,
  completionRate: 0,
  byPriority: { high: 0, medium: 0, low: 0 }
};

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(INITIAL_STATS);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState("");

  async function fetchDashboardData() {
    try {
      const [statsResponse, tasksResponse] = await Promise.all([
        api.get("/tasks/stats/summary"),
        api.get("/tasks", { params: { limit: 6 } })
      ]);

      setStats({ ...INITIAL_STATS, ...statsResponse.data.stats });
      setRecentTasks(tasksResponse.data.tasks.slice(0, 6));
      setError("");
    } catch {
      setError("Unable to load your dashboard. Check that the API is running.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDashboardData();
  }, []);

  async function handleCreateTask(payload) {
    await api.post("/tasks", payload);
    await fetchDashboardData();
  }

  async function handleToggleComplete(task) {
    const nextStatus = task.status === "completed" ? "pending" : "completed";
    try {
      await api.patch(`/tasks/${task._id}`, { status: nextStatus });
      await fetchDashboardData();
    } catch {
      setError("Unable to update task status.");
    }
  }

  const statCards = [
    {
      label: "Total tasks",
      value: stats.total,
      note: `${stats.pending} pending`,
      icon: ListTodo,
      toneClass: "bg-primary-subtle text-primary"
    },
    {
      label: "In progress",
      value: stats.inProgress,
      note: "Currently active",
      icon: Clock3,
      toneClass: "bg-info-subtle text-info-emphasis"
    },
    {
      label: "Completed",
      value: stats.completed,
      note: `${stats.completionRate}% completion rate`,
      icon: CheckCircle2,
      toneClass: "bg-success-subtle text-success"
    },
    {
      label: "Overdue",
      value: stats.overdue,
      note: `${stats.dueSoon} due within 3 days`,
      icon: AlertTriangle,
      toneClass: "bg-warning-subtle text-warning-emphasis"
    }
  ];

  const firstName = user?.name?.split(" ")[0] || "there";

  return (
    <div>
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
        <div>
          <span className="text-uppercase text-secondary fw-semibold small">
            Your workspace
          </span>
          <h1 className="h3 fw-bold mt-1 mb-1">Welcome back, {firstName}.</h1>
          <p className="text-secondary small mb-0">
            Here is a summary of your tasks and upcoming deadlines.
          </p>
        </div>

        <button
          className="btn btn-primary d-inline-flex align-items-center gap-2 align-self-start align-self-sm-auto"
          onClick={() => setIsModalOpen(true)}
        >
          <Plus size={18} /> New task
        </button>
      </div>

      {error && (
        <div className="alert alert-danger py-2 small" role="alert">
          {error}
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="row g-3 mb-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div className="col-6 col-xl-3" key={card.label}>
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <div
                    className={`stat-badge rounded-3 d-inline-flex align-items-center justify-content-center mb-3 ${card.toneClass}`}
                  >
                    <Icon size={20} />
                  </div>
                  <div className="text-secondary small">{card.label}</div>
                  <div className="fs-2 fw-bold my-1">{card.value}</div>
                  <div className="text-secondary small">{card.note}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Completion Overview & Priority Breakdown */}
      <div className="row g-3 mb-4">
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <h5 className="card-title fw-bold mb-1">Completion overview</h5>
                    <p className="text-secondary small mb-0">
                      Completed vs. remaining tasks
                    </p>
                  </div>
                  <span className="fs-3 fw-bold text-primary">
                    {stats.completionRate}%
                  </span>
                </div>

                <div
                  className="progress mb-2"
                  role="progressbar"
                  aria-valuenow={stats.completionRate}
                  aria-valuemin="0"
                  aria-valuemax="100"
                  style={{ height: "10px" }}
                >
                  <div
                    className="progress-bar"
                    style={{ width: `${stats.completionRate}%` }}
                  />
                </div>

                <div className="d-flex justify-content-between text-secondary small">
                  <span>{stats.completed} completed</span>
                  <span>{Math.max(0, stats.total - stats.completed)} remaining</span>
                </div>
              </div>

              <div className="border-top pt-3 mt-4 d-flex flex-wrap justify-content-between align-items-center gap-2 small">
                <span className="text-success d-inline-flex align-items-center gap-1">
                  <CheckCircle2 size={16} /> {stats.completed} of {stats.total} tasks completed.
                </span>
                {stats.dueSoon > 0 && (
                  <span className="badge text-bg-warning">
                    {stats.dueSoon} due in next 3 days
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h5 className="card-title fw-bold mb-1">Workload by priority</h5>
              <p className="text-secondary small mb-3">
                Distribution across all tasks
              </p>

              <div className="d-grid gap-2 mb-3">
                {[
                  { key: "high", label: "High priority", bar: "bg-danger" },
                  { key: "medium", label: "Medium priority", bar: "bg-warning" },
                  { key: "low", label: "Low priority", bar: "bg-success" }
                ].map((item) => {
                  const count = stats.byPriority?.[item.key] || 0;
                  const pct = stats.total ? Math.round((count / stats.total) * 100) : 0;
                  return (
                    <div key={item.key}>
                      <div className="d-flex justify-content-between small mb-1">
                        <span>{item.label}</span>
                        <span className="fw-semibold">{count}</span>
                      </div>
                      <div className="progress" style={{ height: "6px" }}>
                        <div
                          className={`progress-bar ${item.bar}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="d-flex gap-2 pt-2 border-top">
                <button
                  className="btn btn-outline-primary btn-sm flex-fill"
                  onClick={() => setIsModalOpen(true)}
                >
                  <Plus size={15} className="me-1" /> Add task
                </button>
                <Link className="btn btn-outline-secondary btn-sm flex-fill" to="/tasks">
                  Manage tasks <ArrowUpRight size={15} className="ms-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Tasks Table */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <div>
            <h5 className="card-title fw-bold mb-0">Recent tasks</h5>
            <small className="text-secondary">Latest items in your workspace</small>
          </div>
          <Link className="btn btn-sm btn-link text-decoration-none fw-semibold" to="/tasks">
            View all <ArrowUpRight size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="card-body text-center py-5 text-secondary">
            <div className="spinner-border spinner-border-sm me-2" role="status" />
            Loading tasks…
          </div>
        ) : recentTasks.length ? (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th style={{ width: "44px" }} />
                  <th>Task</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Due date</th>
                </tr>
              </thead>
              <tbody>
                {recentTasks.map((task) => {
                  const overdue = isTaskOverdue(task);
                  return (
                    <tr key={task._id}>
                      <td>
                        <button
                          type="button"
                          className={`btn btn-sm rounded-circle p-0 task-toggle-btn ${
                            task.status === "completed"
                              ? "btn-success"
                              : "btn-outline-secondary"
                          }`}
                          title="Toggle completion"
                          onClick={() => handleToggleComplete(task)}
                        >
                          {task.status === "completed" ? "✓" : ""}
                        </button>
                      </td>
                      <td>
                        <div
                          className={`fw-semibold ${
                            task.status === "completed"
                              ? "text-decoration-line-through text-secondary"
                              : ""
                          }`}
                        >
                          {task.title}
                        </div>
                      </td>
                      <td>
                        <span className="badge text-bg-light border text-capitalize">
                          {task.category || "general"}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`badge text-capitalize ${
                            PRIORITY_BADGE[task.priority] || "text-bg-secondary"
                          }`}
                        >
                          {task.priority}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`badge text-capitalize ${
                            STATUS_BADGE[task.status] || "text-bg-secondary"
                          }`}
                        >
                          {task.status}
                        </span>
                      </td>
                      <td className={overdue ? "text-danger fw-semibold small" : "text-secondary small"}>
                        {formatDueDate(task.dueDate)}
                        {overdue && " (Overdue)"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card-body text-center py-5 text-secondary">
            <CalendarDays size={28} className="mb-2" />
            <div className="fw-semibold text-dark">No tasks yet</div>
            <div className="small">Create your first task to get started.</div>
          </div>
        )}
      </div>

      <TaskForm
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleCreateTask}
      />
    </div>
  );
}
