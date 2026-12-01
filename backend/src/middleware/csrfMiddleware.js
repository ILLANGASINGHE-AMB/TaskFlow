const crypto = require("crypto");

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

function issueCsrfToken(req, res) {
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString("hex");
  }

  // Ensure the session and token are saved before responding.
  req.session.save((error) => {
    if (error) {
      console.error("CSRF token session error:", error.message);

      return res.status(500).json({
        success: false,
        message: "Unable to generate security token."
      });
    }

    res.json({
      success: true,
      csrfToken: req.session.csrfToken
    });
  });
}

function verifyCsrfToken(req, res, next) {
  if (SAFE_METHODS.includes(req.method)) {
    return next();
  }

  const submittedToken = req.get("X-CSRF-Token");
  const sessionToken = req.session?.csrfToken;

  if (
    typeof submittedToken !== "string" ||
    typeof sessionToken !== "string"
  ) {
    return res.status(403).json({
      success: false,
      message: "CSRF token missing or invalid."
    });
  }

  const submittedBuffer = Buffer.from(submittedToken);
  const sessionBuffer = Buffer.from(sessionToken);

  if (
    submittedBuffer.length !== sessionBuffer.length ||
    !crypto.timingSafeEqual(submittedBuffer, sessionBuffer)
  ) {
    return res.status(403).json({
      success: false,
      message: "CSRF token missing or invalid."
    });
  }

  next();
}

module.exports = {
  issueCsrfToken,
  verifyCsrfToken
};
