const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const protect = asyncHandler(async (req, res, next) => {
  const authorization = req.headers.authorization;
  if (!authorization || !authorization.startsWith('Bearer ')) {
    throw new AppError('Authentication required', 401);
  }

  const token = authorization.slice(7).trim();
  if (!token) throw new AppError('Authentication required', 401);

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      throw new AppError('Invalid or expired authentication token', 401);
    }
    throw error;
  }

  const user = await User.findById(payload.sub).select('_id name email role');
  if (!user) throw new AppError('The account for this token no longer exists', 401);

  req.user = user;
  next();
});

module.exports = { protect };
