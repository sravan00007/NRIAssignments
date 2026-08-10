/**
 * Global Centralized Error Handler for Express & MongoDB
 */
const errorHandler = (err, req, res, next) => {
  console.error(`[Movie API Error] ${err.name}: ${err.message}`);

  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || 'Internal Server Error';
  let errors = null;

  // Validation Error from Mongoose
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Ticket booking validation failed.';
    errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message
    }));
  }

  // Cast Error (Invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Resource not found with identifier '${err.value}'.`;
  }

  // Duplicate key (code 11000)
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue)[0];
    message = `Duplicate field value: '${field}' must be unique. Value '${err.keyValue[field]}' is already in use.`;
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;
