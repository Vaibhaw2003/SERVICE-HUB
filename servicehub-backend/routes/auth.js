const express  = require('express')
const { body } = require('express-validator')
const router   = express.Router()

const {
  register, login, getMe, updateMe, changePassword,
} = require('../controllers/authController')
const { protect } = require('../middleware/auth')
const validate    = require('../middleware/validate')

// Validation rules
const registerRules = [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('role').optional().isIn(['customer', 'provider']).withMessage('Role must be customer or provider'),
]

const loginRules = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
]

const changePassRules = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters'),
]

// @route  POST /api/auth/register
// @access Public
router.post('/register', registerRules, validate, register)

// @route  POST /api/auth/login
// @access Public
router.post('/login', loginRules, validate, login)

// @route  GET /api/auth/me
// @access Private
router.get('/me', protect, getMe)

// @route  PUT /api/auth/me
// @access Private
router.put('/me', protect, [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('phone').optional().trim(),
  body('address').optional().trim(),
], validate, updateMe)

// @route  PUT /api/auth/change-password
// @access Private
router.put('/change-password', protect, changePassRules, validate, changePassword)

module.exports = router
