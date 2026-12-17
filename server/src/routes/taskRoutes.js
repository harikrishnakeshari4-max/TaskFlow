import { Router } from "express";
import { body, param, query } from "express-validator";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  listTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  taskStats
} from "../controllers/taskController.js";

const router = Router();
router.use(protect);

const idRule = param("id").isMongoId().withMessage("Invalid task ID");
const taskBodyRules = [
  body("description").optional().isLength({ max: 2000 }).withMessage("Description is too long"),
  body("status").optional().isIn(["pending", "in-progress", "completed"]).withMessage("Invalid status"),
  body("priority").optional().isIn(["low", "medium", "high"]).withMessage("Invalid priority"),
  body("category").optional().isIn(["general", "work", "personal", "study", "other"]).withMessage("Invalid category"),
  body("dueDate").optional({ values: "null" }).isISO8601().withMessage("Due date must be a valid date")
];

router.get("/stats/summary", taskStats);

router.get(
  "/",
  [
    query("status").optional().isIn(["pending", "in-progress", "completed"]),
    query("priority").optional().isIn(["low", "medium", "high"]),
    query("category").optional().isIn(["general", "work", "personal", "study", "other"]),
    query("overdue").optional().isIn(["true", "false"]),
    query("sort").optional().isIn(["newest", "oldest", "dueDate", "priority", "title"]),
    query("page").optional().isInt({ min: 1 }),
    query("limit").optional().isInt({ min: 1, max: 100 }),
    validate
  ],
  listTasks
);

router.post(
  "/",
  [
    body("title").trim().isLength({ min: 2, max: 120 }).withMessage("Title must be 2–120 characters"),
    ...taskBodyRules,
    validate
  ],
  createTask
);

router.get("/:id", [idRule, validate], getTask);

router.patch(
  "/:id",
  [
    idRule,
    body("title").optional().trim().isLength({ min: 2, max: 120 }).withMessage("Title must be 2–120 characters"),
    ...taskBodyRules,
    validate
  ],
  updateTask
);

router.delete("/:id", [idRule, validate], deleteTask);

export default router;
