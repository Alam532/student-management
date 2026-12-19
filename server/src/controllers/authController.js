const jwt = require('jsonwebtoken');
const { matchedData } = require('express-validator');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

function createToken(userId) {
  return jwt.sign({}, process.env.JWT_SECRET, {
    subject: userId.toString(),
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
  };
}

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = matchedData(req);
  const user = await User.create({ name, email, password, role: 'user' });

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: { user: publicUser(user), token: createToken(user._id) }
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = matchedData(req);
  const user = await User.findOne({ email }).select('+password');
  const passwordMatches = user ? await user.comparePassword(password) : false;
  if (!passwordMatches) throw new AppError('Invalid email or password', 401);

  res.status(200).json({
    success: true,
    message: 'Signed in successfully',
    data: { user: publicUser(user), token: createToken(user._id) }
  });
});

const getCurrentUser = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: publicUser(req.user) }
  });
});

module.exports = { register, login, getCurrentUser };
