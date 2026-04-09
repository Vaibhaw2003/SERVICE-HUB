const express  = require('express')
const { body } = require('express-validator')
const router   = express.Router()

const {
  getAll, getOne, getServices, getDashboard, updateMe,
} = require('../controllers/providerController')
const { protect, authorize } = require('../middleware/auth')
const validate = require('../middleware/validate')

// @route  GET /api/providers
// @access Public
router.get('/', getAll)

// @route  GET /api/providers/me/dashboard
// @access Private / provider
router.get('/me/dashboard', protect, authorize('provider', 'admin'), getDashboard)

// @route  PUT /api/providers/me
// @access Private / provider
router.put('/me', protect, authorize('provider', 'admin'), [
  body('bio').optional().trim().isLength({ max: 500 }).withMessage('Bio max 500 chars'),
  body('skills').optional().isArray().withMessage('Skills must be an array'),
  body('available').optional().isBoolean(),
], validate, updateMe)

// @route  GET /api/providers/:id
// @access Public
router.get('/:id', getOne)

// @route  GET /api/providers/:id/services
// @access Public
router.get('/:id/services', getServices)

module.exports = router
