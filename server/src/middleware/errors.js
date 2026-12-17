export function notFound(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

export function errorHandler(err, req, res, next) {
  console.error(err);

  if (err.code === 11000) {
    return res.status(409).json({
      message: "An account with this email already exists"
    });
  }

  if (err.name === "ValidationError") {
    const details = Object.values(err.errors)
      .map((fieldError) => fieldError.message)
      .join(", ");
    return res.status(400).json({ message: details });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid resource identifier" });
  }

  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 ? "Internal server error" : err.message;
  res.status(statusCode).json({ message });
}
