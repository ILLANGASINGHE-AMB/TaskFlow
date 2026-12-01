
const express = require("express");
const rateLimit = require("express-rate-limit");
const { issueCsrfToken } = require("../middleware/csrfMiddleware");

const {
  register,
  login,
  me,
  logout
} = require("../controllers/authController");

const router = express.Router();

// Login: allow 5 failed attempts per 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later."
  }
});

// Registration: allow 5 requests per hour
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many registration attempts. Please try again later."
  }
});

// Authentication routes
router.get("/csrf", issueCsrfToken);
router.post("/register", registerLimiter, register);
router.post("/login", loginLimiter, login);

router.get("/me", me);
router.post("/logout", logout);

module.exports = router;
