const express = require("express");

const requireAuth = require("../middleware/authMiddleware");
const validateTaskId = require("../middleware/validateTaskId");

const {
  getTasks,
  getTask,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask
} = require("../controllers/taskController");

const router = express.Router();

// All task routes require authentication
router.use(requireAuth);

// Task routes
router.get("/", getTasks);
router.post("/", createTask);

router.get("/:id", validateTaskId, getTask);
router.put("/:id", validateTaskId, updateTask);
router.patch("/:id/status", validateTaskId, updateTaskStatus);
router.delete("/:id", validateTaskId, deleteTask);

module.exports = router;
