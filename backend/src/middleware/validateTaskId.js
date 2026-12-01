const { z } = require("zod");

const taskIdSchema = z.string().uuid();

function validateTaskId(req, res, next) {
  const result = taskIdSchema.safeParse(req.params.id);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid task ID format."
    });
  }

  next();
}

module.exports = validateTaskId;
