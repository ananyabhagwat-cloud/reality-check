export function notFound(_req, res) { res.status(404).json({ error: 'Route not found.' }); }
export function errorHandler(error, _req, res, _next) {
  if (error?.name === 'ZodError') return res.status(400).json({ error: 'Invalid request.', details: error.issues });
  if (error?.code === 11000) return res.status(409).json({ error: 'That record already exists.' });
  if (error?.name === 'CastError') return res.status(400).json({ error: 'Invalid identifier.' });
  console.error(error);
  res.status(error.status || 500).json({ error: error.status ? error.message : 'An unexpected server error occurred.' });
}
