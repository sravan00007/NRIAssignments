const ApiError = require('../utils/apiError');

/**
 * 404 Route Not Found Middleware
 */
const notFoundHandler = (req, res, next) => {
  next(ApiError.notFound(`Cannot ${req.method} ${req.originalUrl} - Route Not Found`));
};

module.exports = notFoundHandler;
