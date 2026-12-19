const express = require('express');
const { body } = require('express-validator');
const { register, login, getCurrentUser } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validateRequest');

const router = express.Router();

const nameValidation = body('name')
  .trim()
  .isLength({ min: 2, max: 80 })
  .withMessage('Name must be between 2 and 80 characters');
const emailValidation = body('email')
  .trim()
  .normalizeEmail()
  .isEmail()
  .withMessage('Enter a valid email address')
  .isLength({ max: 254 })
  .withMessage('Email cannot exceed 254 characters');
const passwordValidation = body('password')
  .isString()
  .isLength({ min: 8, max: 128 })
  .withMessage('Password must be between 8 and 128 characters');

router.post('/register', nameValidation, emailValidation, passwordValidation, validateRequest, register);
router.post(
  '/login',
  body('email').trim().normalizeEmail().isEmail().withMessage('Enter a valid email address'),
  body('password').isString().notEmpty().withMessage('Password is required'),
  validateRequest,
  login
);
router.get('/me', protect, getCurrentUser);

module.exports = router;
