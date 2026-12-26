import { logger } from '../config/logger.js';

export class AppError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
  }
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    logger.warn(
      {
        source: 'middleware/errorHandler',
        code: err.code,
        status: err.status,
        path: req.originalUrl,
        tenantId: req.user?.tenantId,
      },
      err.message,
    );
    return res.status(err.status).json({
      error: {
        code: err.code,
        message: err.message,
      },
    });
  }

  logger.error(
    {
      source: 'middleware/errorHandler',
      path: req.originalUrl,
      tenantId: req.user?.tenantId,
      err: err.message,
    },
    'Unhandled server error',
  );

  return res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred',
    },
  });
}
