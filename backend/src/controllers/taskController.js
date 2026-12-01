
const { z } = require("zod");
const pool = require("../config/database");

// TASK VALIDATION

const taskSchema = z.strictObject({
  title: z.string().trim().min(1).max(200),

  description: z.string()
    .trim()
    .max(5000)
    .nullable()
    .optional(),

  priority: z.enum(["Low", "Medium", "High"])
    .default("Medium"),

  status: z.enum(["Pending", "In Progress", "Completed"])
    .default("Pending"),

  due_date: z.iso.date()
    .nullable()
    .optional(),

  due_time: z.string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .nullable()
    .optional()
});

const statusSchema = z.strictObject({
  status: z.enum(["Pending", "In Progress", "Completed"])
});
// GET ALL TASKS
async function getTasks(req, res) {
  try {
    const result = await pool.query(
      `SELECT * FROM tasks
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.session.userId]
    );

    res.json({
      success: true,
      tasks: result.rows
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      success: false,
      message: "Unable to retrieve tasks."
    });
  }
}

// GET ONE TASK
async function getTask(req, res) {
  try {
    const result = await pool.query(
      `SELECT * FROM tasks
       WHERE id = $1 AND user_id = $2`,
      [req.params.id, req.session.userId]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Task not found."
      });
    }

    res.json({
      success: true,
      task: result.rows[0]
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      success: false,
      message: "Unable to retrieve task."
    });
  }
}

// CREATE TASK
async function createTask(req, res) {
  const validation = taskSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid task details."
    });
  }

  const {
    title,
    description,
    priority,
    status,
    due_date,
    due_time
  } = validation.data;

  try {
    const result = await pool.query(
      `INSERT INTO tasks
       (user_id, title, description, priority, status, due_date, due_time)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        req.session.userId,
        title,
        description ?? null,
        priority,
        status,
        due_date ?? null,
        due_time ?? null
      ]
    );

    res.status(201).json({
      success: true,
      message: "Task created successfully.",
      task: result.rows[0]
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      success: false,
      message: "Unable to create task."
    });
  }
}

// UPDATE TASK
async function updateTask(req, res) {
  const validation = taskSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid task details."
    });
  }

  const {
    title,
    description,
    priority,
    status,
    due_date,
    due_time
  } = validation.data;

  try {
    const result = await pool.query(
      `UPDATE tasks
       SET title = $1,
           description = $2,
           priority = $3,
           status = $4,
           due_date = $5,
           due_time = $6
       WHERE id = $7 AND user_id = $8
       RETURNING *`,
      [
        title,
        description ?? null,
        priority,
        status,
        due_date ?? null,
        due_time ?? null,
        req.params.id,
        req.session.userId
      ]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Task not found."
      });
    }

    res.json({
      success: true,
      message: "Task updated successfully.",
      task: result.rows[0]
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      success: false,
      message: "Unable to update task."
    });
  }
}

// UPDATE TASK STATUS
async function updateTaskStatus(req, res) {
  const validation = statusSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid task status."
    });
  }

  try {
    const result = await pool.query(
      `UPDATE tasks
       SET status = $1
       WHERE id = $2 AND user_id = $3
       RETURNING *`,
      [
        validation.data.status,
        req.params.id,
        req.session.userId
      ]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Task not found."
      });
    }

    res.json({
      success: true,
      message: "Task status updated.",
      task: result.rows[0]
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      success: false,
      message: "Unable to update task status."
    });
  }
}

// DELETE TASK
async function deleteTask(req, res) {
  try {
    const result = await pool.query(
      `DELETE FROM tasks
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [req.params.id, req.session.userId]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Task not found."
      });
    }

    res.json({
      success: true,
      message: "Task deleted successfully."
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      success: false,
      message: "Unable to delete task."
    });
  }
}

module.exports = {
  getTasks,
  getTask,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask
};
