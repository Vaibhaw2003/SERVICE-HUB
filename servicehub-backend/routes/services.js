const express  = require('express')
const { body } = require('express-validator')
const router   = express.Router()

const {
  getAll, getOne, getFeatured, create, update, remove,
} = require('../controllers/serviceController')
const {
  getByService, create: createReview,
} = require('../controllers/reviewController')
const { protect, authorize, optionalAuth } = require('../middleware/auth')
const validate = require('../middleware/validate')

const serviceRules = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('categoryId').notEmpty().withMessage('Category ID is required'),
  body('category').notEmpty().withMessage('Category name is required'),
  body('providerId').notEmpty().withMessage('Provider ID is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
]

const reviewRules = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1–5'),
  body('comment').trim().isLength({ min: 10 }).withMessage('Comment must be at least 10 characters'),
]

// @route  GET /api/services/featured
// @access Public
// NOTE: must be before /:id so Express does not treat 'featured' as an id
router.get('/featured', getFeatured)

// @route  GET /api/services
// @access Public
router.get('/', optionalAuth, getAll)

// @route  GET /api/services/:id
// @access Public
router.get('/:id', optionalAuth, getOne)

// @route  POST /api/services
// @access Private / admin | provider
router.post('/', protect, authorize('admin', 'provider'), serviceRules, validate, create)

// @route  PUT /api/services/:id
// @access Private / admin | provider
router.put('/:id', protect, authorize('admin', 'provider'), validate, update)

// @route  DELETE /api/services/:id
// @access Private / admin
router.delete('/:id', protect, authorize('admin'), remove)

// ── Nested reviews ─────────────────────────────────────────

// @route  GET /api/services/:serviceId/reviews
// @access Public
router.get('/:serviceId/reviews', getByService)

// @route  POST /api/services/:serviceId/reviews
// @access Private / customer
router.post('/:serviceId/reviews', protect, reviewRules, validate, createReview)

module.exports = router
