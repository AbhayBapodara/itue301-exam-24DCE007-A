export function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function globalErrorHandler(err, req, res, _next) {
  // Mongoose validation failure
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      message: messages[0] || 'Validation failed.',
      errors: messages,
    });
  }

  // Mongoose invalid ObjectId / type cast error
  if (err.name === 'CastError') {
    return res.status(400).json({
      message: `Invalid identifier or value for ${err.path}.`,
    });
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    if (err.keyPattern?.email) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
      });
    }

    if (err.keyPattern?.doctorId || err.keyPattern?.timeSlot) {
      return res.status(409).json({
        message: 'This time slot is already booked for the selected doctor and date.',
      });
    }

    return res.status(409).json({
      message: 'Duplicate resource conflict.',
    });
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({
      message: 'Invalid or expired authentication token.',
    });
  }

  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) {
    console.error('[Server Error]', err);
  }

  res.status(statusCode).json({
    message: err.message || 'Internal server error.',
  });
}
