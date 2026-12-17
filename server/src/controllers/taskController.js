import Task from "../models/Task.js";

const ALLOWED_FIELDS = ["title", "description", "status", "priority", "category", "dueDate"];
const PRIORITY_ORDER = { high: 3, medium: 2, low: 1 };
const SORT_MAP = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  dueDate: { dueDate: 1, createdAt: -1 },
  title: { title: 1, createdAt: -1 }
};

export async function listTasks(req, res, next) {
  try {
    const filter = { user: req.user._id };

    if (req.query.status) filter.status = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;
    if (req.query.category) filter.category = req.query.category;

    if (req.query.overdue === "true") {
      if (filter.status === "completed") {
        return res.json({ tasks: [], pagination: { total: 0, page: 1, limit: 20, totalPages: 1 } });
      }
      filter.status = filter.status || { $ne: "completed" };
      filter.dueDate = { $lt: new Date(), $ne: null };
    }

    if (req.query.search) {
      const escaped = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = { $regex: escaped, $options: "i" };
      filter.$or = [{ title: regex }, { description: regex }];
    }

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));
    const skip = (page - 1) * limit;
    const total = await Task.countDocuments(filter);

    let tasks;
    if (req.query.sort === "priority") {
      tasks = await Task.find(filter).sort({ createdAt: -1 });
      tasks.sort((a, b) => (PRIORITY_ORDER[b.priority] || 0) - (PRIORITY_ORDER[a.priority] || 0));
      tasks = tasks.slice(skip, skip + limit);
    } else {
      const sortBy = SORT_MAP[req.query.sort] || SORT_MAP.newest;
      tasks = await Task.find(filter).sort(sortBy).skip(skip).limit(limit);
    }

    res.json({
      tasks,
      pagination: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) }
    });
  } catch (err) {
    next(err);
  }
}

export async function getTask(req, res, next) {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ task });
  } catch (err) {
    next(err);
  }
}

export async function createTask(req, res, next) {
  try {
    const { title, description, status, priority, category, dueDate } = req.body;
    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      status,
      priority,
      category,
      dueDate: dueDate || null,
      completedAt: status === "completed" ? new Date() : null
    });
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
}

export async function updateTask(req, res, next) {
  try {
    const updates = {};
    for (const field of ALLOWED_FIELDS) {
      if (field in req.body) updates[field] = req.body[field];
    }

    if (updates.dueDate === "") updates.dueDate = null;
    if ("status" in updates) {
      updates.completedAt = updates.status === "completed" ? new Date() : null;
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updates,
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ task });
  } catch (err) {
    next(err);
  }
}

export async function deleteTask(req, res, next) {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted successfully" });
  } catch (err) {
    next(err);
  }
}

export async function taskStats(req, res, next) {
  try {
    const tasks = await Task.find({ user: req.user._id }).select("status priority dueDate");
    const now = new Date();
    const threeDaysAhead = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "completed").length;
    const pending = tasks.filter((t) => t.status === "pending").length;
    const inProgress = tasks.filter((t) => t.status === "in-progress").length;
    const overdue = tasks.filter((t) => t.status !== "completed" && t.dueDate && t.dueDate < now).length;
    const dueSoon = tasks.filter(
      (t) => t.status !== "completed" && t.dueDate && t.dueDate >= now && t.dueDate <= threeDaysAhead
    ).length;

    const byPriority = {
      high: tasks.filter((t) => t.priority === "high").length,
      medium: tasks.filter((t) => t.priority === "medium").length,
      low: tasks.filter((t) => t.priority === "low").length
    };

    res.json({
      stats: {
        total,
        completed,
        pending,
        inProgress,
        overdue,
        dueSoon,
        completionRate: total ? Math.round((completed / total) * 100) : 0,
        byPriority
      }
    });
  } catch (err) {
    next(err);
  }
}
