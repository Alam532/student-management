function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  let statusCode = error.statusCode || 500;
  let message = error.message || 'Internal server error';
  let details = error.errors;

  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Request validation failed';
    details = Object.values(error.errors).map(({ path, message: fieldMessage }) => ({
      path,
      msg: fieldMessage
    }));
  } else if (error.code === 11000) {
    statusCode = 409;
    const field = Object.keys(error.keyPattern || {})[0];
    message = field ? `${field} is already in use` : 'A record with these values already exists';
    details = [{ path: field, msg: message }];
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${error.path}`;
  } else if (!error.isOperational) {
    statusCode = 500;
    message = 'Internal server error';
  }

  if (statusCode >= 500) {
    console.error(error);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { errors: details } : {}),
    ...(process.env.NODE_ENV === 'development' && statusCode >= 500
      ? { stack: error.stack }
      : {})
  });
}

module.exports = errorHandler;
