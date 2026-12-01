
require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const pool = require("./config/database");

const sessionMiddleware = require("./middleware/sessionMiddleware");
const validateOrigin = require("./middleware/originMiddleware");
const { verifyCsrfToken } = require("./middleware/csrfMiddleware");

const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");

const app = express();

// Trust Nginx reverse proxy
app.set("trust proxy", 1);

// Security headers
app.use(helmet());

// Limit request body size
app.use(express.json({ limit: "10kb" }));

// General API rate limit
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later."
  }
});

app.use(generalLimiter);

// Session management
app.use(sessionMiddleware);

// Validate origins for state-changing requests
app.use(validateOrigin);

// Verify CSRF tokens
app.use(verifyCsrfToken);

// API root
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "TaskFlow API is running!"
  });
});

// Database health check
app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.json({
      success: true,
      server: "online",
      database: "connected"
    });
  } catch (error) {
    console.error("Database health check:", error.message);

    res.status(503).json({
      success: false,
      server: "online",
      database: "disconnected"
    });
  }
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Task management routes
app.use("/api/tasks", taskRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found."
  });
});

// General error handler
app.use((error, req, res, next) => {
  console.error("Server error:", error.message);

  if (res.headersSent) {
    return next(error);
  }

  res.status(500).json({
    success: false,
    message: "Internal server error."
  });
});

// Start server
const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`TaskFlow backend running on port ${PORT}`);
});

// Graceful shutdown
async function shutdown() {
  console.log("Shutting down TaskFlow backend...");

  server.close(async () => {
    try {
      await pool.end();

      console.log("Database connection closed.");

      process.exit(0);
    } catch (error) {
      console.error("Shutdown error:", error.message);
      process.exit(1);
    }
  });
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

