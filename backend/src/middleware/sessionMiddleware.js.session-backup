
const session = require("express-session");
const pgSession = require("connect-pg-simple")(session);
const pool = require("../config/database");

const SESSION_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

const sessionMiddleware = session({
  store: new pgSession({
    pool,
    tableName: "user_sessions",
    createTableIfMissing: true,

    // Match PostgreSQL session lifetime to cookie lifetime
    ttl: SESSION_MAX_AGE / 1000,

    // Automatically remove expired sessions
    pruneSessionInterval: 15 * 60,

    // Refresh session expiry when the session is touched
    disableTouch: false
  }),

  name: "taskflow.sid",
  secret: process.env.SESSION_SECRET,

  resave: false,
  saveUninitialized: false,

  cookie: {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE
  }
});

module.exports = sessionMiddleware;
