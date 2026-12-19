const express = require('express');
const { body, param, query } = require('express-validator');
const {
  listStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentStats
} = require('../controllers/studentController');
const { protect } = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validateRequest = require('../middleware/validateRequest');

const router = express.Router();
router.use(protect);

const studentFields = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('rollNumber')
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage('Roll number must be between 1 and 30 characters'),
  body('email')
    .trim()
    .normalizeEmail()
    .isEmail()
    .withMessage('Enter a valid email address')
    .isLength({ max: 254 })
    .withMessage('Email cannot exceed 254 characters'),
  body('phone')
    .trim()
    .matches(/^\+?[0-9\s().-]{7,20}$/)
    .withMessage('Enter a valid phone number'),
  body('gender')
    .isIn(['female', 'male', 'non-binary', 'prefer-not-to-say'])
    .withMessage('Select a valid gender'),
  body('dateOfBirth')
    .isISO8601()
    .withMessage('Enter a valid date of birth')
    .custom((value) => new Date(value) < new Date())
    .withMessage('Date of birth must be in the past'),
  body('course')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Course/department must be between 2 and 100 characters'),
  body('semester')
    .isInt({ min: 1, max: 12 })
    .withMessage('Semester must be a whole number between 1 and 12')
    .toInt(),
  body('address')
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Address must be between 5 and 500 characters'),
  body('status').optional().isIn(['active', 'inactive']).withMessage('Select a valid status')
];

const listQueryValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer').toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
    .toInt(),
  query('search')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search cannot exceed 100 characters'),
  query('sort')
    .optional()
    .isIn(['createdAt', '-createdAt', 'name', '-name', 'rollNumber', '-rollNumber', 'course', '-course'])
    .withMessage('Sort must be a supported field, optionally prefixed with -')
    .customSanitizer((value) => {
      const descending = value.startsWith('-');
      return { [descending ? value.slice(1) : value]: descending ? -1 : 1 };
    })
];

router.get('/stats', getStudentStats);
router.get('/', listQueryValidation, validateRequest, listStudents);
router.get('/:id', param('id').isMongoId().withMessage('Invalid student ID'), validateRequest, getStudent);
router.post('/', authorize('admin'), studentFields, validateRequest, createStudent);
router.put(
  '/:id',
  authorize('admin'),
  param('id').isMongoId().withMessage('Invalid student ID'),
  studentFields,
  validateRequest,
  updateStudent
);
router.delete('/:id', authorize('admin'), param('id').isMongoId().withMessage('Invalid student ID'), validateRequest, deleteStudent);

module.exports = router;
