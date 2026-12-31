import jwt from 'jsonwebtoken';

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export const verify = (token) => jwt.verify(token, process.env.JWT_SECRET);

export function requireAuth(req, res, next) {
  try {
    req.user = verify(req.headers.authorization?.split(' ')[1]);
    next();
  } catch {
    next(new HttpError(401, 'Please log in again'));
  }
}

export function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message;
  if (err.name === 'ValidationError' || err.name === 'CastError') status = 400;
  if (err.code === 11000) { status = 409; message = 'That email or SKU already exists'; }
  if (status === 500) { console.error(err); message = 'Something went wrong on the server'; }
  res.status(status).json({ message });
}
