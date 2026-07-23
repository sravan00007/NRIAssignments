const ApiError = require('../utils/apiError');
const { errorResponse } = require('../utils/apiResponse');

/**
 * Global Centralized Error Handling Middleware
 */
const errorHandler = (err, req, res, next) => {
  let error = err;

  // Handle Mongoose CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    const message = `Invalid resource identifier: ${err.value}`;
    error = ApiError.badRequest(message);
  }

  // Handle Mongoose duplicate key conflict (code 11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    const value = err.keyValue ? err.keyValue[field] : '';
    const message = `A record with ${field} '${value}' already exists`;
    error = ApiError.conflict(message, [{ field, message: `${field} must be unique` }]);
  }

  // Handle Mongoose Schema ValidationError
  if (err.name === 'ValidationError') {
    const formattedErrors = Object.values(err.errors).map((val) => ({
      field: val.path,
      message: val.message
    }));
    error = ApiError.badRequest('Database validation error', formattedErrors);
  }

  // Ensure error is an instance of ApiError
  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    const message = error.message || 'Internal Server Error';
    error = new ApiError(statusCode, message, null, false, err.stack);
  }

  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';
  const errors = error.errors || null;

  // Log non-operational or server errors
  if (process.env.NODE_ENV === 'development' || !error.isOperational) {
    console.error(`[Error] ${statusCode} - ${message}`, error.stack || '');
  }

  return errorResponse(res, message, errors, statusCode);
};

module.exports = errorHandler;
