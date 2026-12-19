import { PRIORITIES, STATUSES } from '../models/Bug.js';

export function validateBug(body) {
  const errors = {};
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: { body: 'An object containing bug details is required.' } };
  }

  const { title, description, priority, status } = body;
  const data = {
    title: typeof title === 'string' ? title.trim() : '',
    description: typeof description === 'string' ? description.trim() : '',
    priority,
    status,
  };
  if (data.title.length < 3 || data.title.length > 100) errors.title = 'Title must be 3–100 characters.';
  if (data.description.length < 5 || data.description.length > 2000) errors.description = 'Description must be 5–2000 characters.';
  if (!PRIORITIES.includes(priority)) errors.priority = 'Choose a valid priority.';
  if (!STATUSES.includes(status)) errors.status = 'Choose a valid status.';
  if (Object.keys(body).some((key) => !['title', 'description', 'priority', 'status'].includes(key))) {
    errors.body = 'Unexpected field in request.';
  }
  return { data, errors };
}

export function requireValidBug(req, res, next) {
  const { data, errors } = validateBug(req.body);
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: 'Please check the bug details.', errors });
  }
  req.validatedBug = data;
  next();
}

export function requireValidId(req, res, next) {
  if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
    return res.status(400).json({ message: 'Invalid bug ID.' });
  }
  next();
}
