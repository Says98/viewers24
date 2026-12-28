// Global Error Handler Middleware
const errorHandler = (err, req, res, next) => {
  console.error('❌ Internal Error Stack:', err.stack || err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.errors ? { errors: err.errors } : {}),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

// 404 Route Not Found Handler
const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `API Route Not Found - ${req.originalUrl}`
  });
};

module.exports = {
  errorHandler,
  notFoundHandler
};
