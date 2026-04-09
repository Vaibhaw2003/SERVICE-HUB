const express  = require('express')
const { body } = require('express-validator')
const router   = express.Router()

const {
  getMyBookings, getOne, create,
  updateStatus, remove, getProviderBookings,
} = require('../controllers/bookingController')
const { protect, authorize } = require('../middleware/auth')
const validate = require('../middleware/validate')

const createRules = [
  body('serviceId').notEmpty().withMessage('Service ID is required'),
  body('date').notEmpty().withMessage('Date is required'),
  body('time').notEmpty().withMessage('Time is required'),
  body('address').trim().notEmpty().withMessage('Address is required'),
]

const statusRules = [
  body('status')
    .isIn(['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'])
    .withMessage('Invalid status value'),
]

// @route  GET /api/bookings
// @access Private — returns logged-in user's bookings
router.get('/', protect, getMyBookings)

// @route  GET /api/bookings/provider
// @access Private / provider
router.get('/provider', protect, authorize('provider', 'admin'), getProviderBookings)

// @route  GET /api/bookings/:id
// @access Private
router.get('/:id', protect, getOne)

// @route  POST /api/bookings
// @access Private / customer
router.post('/', protect, createRules, validate, create)

// @route  PUT /api/bookings/:id/status
// @access Private
router.put('/:id/status', protect, statusRules, validate, updateStatus)

// @route  DELETE /api/bookings/:id
// @access Private / admin
router.delete('/:id', protect, authorize('admin'), remove)

module.exports = router
