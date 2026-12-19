const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return next(new AppError('Request validation failed', 400, result.array()));
  }
  return next();
}

module.exports = validateRequest;
