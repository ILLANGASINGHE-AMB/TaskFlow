const ALLOWED_ORIGIN = "https" + "://" + "ajntaskflow" + "." + "duckdns" + "." + "org";

const METHODS_TO_PROTECT = [
  "POST",
  "PUT",
  "PATCH",
  "DELETE"
];

function validateOrigin(req, res, next) {

  if (!METHODS_TO_PROTECT.includes(req.method)) {
    return next();
  }

  // Check browser Fetch Metadata
  const fetchSite = req.get("Sec-Fetch-Site");

  if (fetchSite === "cross-site") {
    return res.status(403).json({
      success: false,
      message: "Cross-site requests are not allowed."
    });
  }

  // Validate request Origin
  const origin = req.get("Origin");

  if (origin !== ALLOWED_ORIGIN) {
    return res.status(403).json({
      success: false,
      message: "Request origin not allowed."
    });
  }

  next();
}

module.exports = validateOrigin;
