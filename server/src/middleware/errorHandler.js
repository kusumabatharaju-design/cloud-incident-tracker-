export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Malformed JSON request body" });
  }

  if (error.name === "CastError" || error.name === "BSONError") {
    return res.status(400).json({ error: "Invalid resource identifier" });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      error: "Validation failed",
      details: Object.values(error.errors).map(({ path, message }) => ({
        path,
        message,
      })),
    });
  }

  console.error(error);
  return res.status(500).json({ error: "Internal server error" });
}
