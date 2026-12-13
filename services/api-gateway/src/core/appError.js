class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', details = null) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Error.captureStackTrace?.(this, this.constructor);
  }
}

class BadRequestError extends AppError {
  constructor(message, details = null) { super(message, 400, 'BAD_REQUEST', details); }
}

class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') { super(message, 401, 'UNAUTHORIZED'); }
}

class ForbiddenError extends AppError {
  constructor(message = 'Insufficient permissions') { super(message, 403, 'FORBIDDEN'); }
}

class NotFoundError extends AppError {
  constructor(message = 'Resource not found') { super(message, 404, 'NOT_FOUND'); }
}

class ConflictError extends AppError {
  constructor(message, details = null) { super(message, 409, 'CONFLICT', details); }
}

class TooManyRequestsError extends AppError {
  constructor(message = 'Too many requests, please slow down.') { super(message, 429, 'RATE_LIMITED'); }
}

module.exports = { AppError, BadRequestError, UnauthorizedError, ForbiddenError, NotFoundError, ConflictError, TooManyRequestsError };
