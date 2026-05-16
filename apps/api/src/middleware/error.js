export function errorHandler(err, _req, res, _next) {
  const status = err.status ?? err.statusCode ?? 500;
  if (status >= 500) console.error('[api] error:', err);
  res.status(status).json({
    error:   err.message ?? 'Internal server error',
    details: err.details,
  });
}
