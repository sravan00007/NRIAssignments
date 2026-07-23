/**
 * Standard API Response Structures
 */

/**
 * Sends a standardized success response.
 * @param {object} res - Express response object
 * @param {string} message - Human readable success message
 * @param {*} data - Response payload
 * @param {number} statusCode - HTTP status code (default 200)
 */
const successResponse = (res, message = 'Success', data = null, statusCode = 200) => {
  const responsePayload = {
    success: true,
    message,
    ...(data !== null && { data })
  };
  return res.status(statusCode).json(responsePayload);
};

/**
 * Sends a standardized error response.
 * @param {object} res - Express response object
 * @param {string} message - Human readable error message
 * @param {Array|object|null} errors - Field validation errors or error details
 * @param {number} statusCode - HTTP status code (default 500)
 */
const errorResponse = (res, message = 'An error occurred', errors = null, statusCode = 500) => {
  const responsePayload = {
    success: false,
    message,
    ...(errors !== null && { errors })
  };
  return res.status(statusCode).json(responsePayload);
};

module.exports = {
  successResponse,
  errorResponse
};
