export const PRIORITY_BADGE = {
  high: "bg-danger-subtle text-danger",
  medium: "bg-warning-subtle text-warning-emphasis",
  low: "bg-success-subtle text-success"
};

export const STATUS_BADGE = {
  pending: "bg-secondary-subtle text-secondary-emphasis",
  "in-progress": "bg-primary-subtle text-primary",
  completed: "bg-success-subtle text-success"
};

export function isTaskOverdue(task) {
  if (!task?.dueDate || task.status === "completed") return false;
  return new Date(task.dueDate) < new Date();
}

export function formatDueDate(dueDate) {
  if (!dueDate) return "No due date";
  return new Date(dueDate).toLocaleDateString();
}
