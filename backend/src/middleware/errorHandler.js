function notFound(req, res) {
  res.status(404).json({ status: 'error', message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  console.error(err);
  res.status(err.status || 500).json({ status: 'error', message: err.message || 'Internal server error' });
}

module.exports = { notFound, errorHandler };
