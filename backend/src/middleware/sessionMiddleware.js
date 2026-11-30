const session = require("express-session");
const pgSession = require("connect-pg-simple")(session);
const pool = require("../config/database");

const sessionMiddleware = session({
  store: new pgSession({
    pool,
    tableName: "user_sessions",
    createTableIfMissing: true
  }),

  name: "taskflow.sid",

  secret: process.env.SESSION_SECRET,

  resave: false,
  saveUninitialized: false,

  cookie: {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000
  }
});

module.exports = sessionMiddleware;
