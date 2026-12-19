export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body must be valid JSON.' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request is too large.' });
  }
  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: 'The database rejected invalid bug details.' });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid request value.' });
  }
  // Do not expose stack traces or database credentials to the client.
  console.error('Request failed:', error.name, error.message);
  return res.status(500).json({ message: 'Something went wrong. Try again in a moment.' });
}
