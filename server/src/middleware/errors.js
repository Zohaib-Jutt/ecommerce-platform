import multer from 'multer';
import { HttpError } from '../utils/http.js';
import { cleanupRequestFiles } from './upload.js';

export function notFoundHandler(req, _res, next) {
  next(new HttpError(404, `Route ${req.method} ${req.originalUrl} not found.`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  cleanupRequestFiles(req);

  let status = err.status || 500;
  let message = err.message || 'Something went wrong.';
  let errors = err.errors;

  if (err instanceof multer.MulterError) {
    status = 422;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Each image must be 2 MB or smaller.' : err.message;
    errors = undefined;
  } else if (err.name === 'ValidationError') {
    status = 422;
    errors = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]));
    message = Object.values(errors)[0];
  } else if (err.name === 'CastError') {
    status = 404;
    message = 'Resource not found.';
    errors = undefined;
  } else if (err.code === 11000) {
    status = 422;
    const field = Object.keys(err.keyPattern || err.keyValue || { value: 1 })[0];
    message = `This ${field} has already been taken.`;
    errors = { [field]: message };
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid JSON body.';
  }

  if (status >= 500 && !(err instanceof HttpError)) console.error(err);
  if (!(err instanceof HttpError) && status >= 500) message = 'Server error. Please try again.';

  res.status(status).json({ message, ...(errors && typeof errors === 'object' ? { errors } : {}) });
}
