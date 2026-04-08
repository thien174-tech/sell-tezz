const { errorResponse } = require("../utils/response");

const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  return errorResponse(
    res,
    err.message || "Internal Server Error",
    statusCode,
    process.env.NODE_ENV === "development" ? err.stack : null
  );
};

module.exports = {
  notFound,
  errorHandler,
};
