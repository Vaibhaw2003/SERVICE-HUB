const express  = require('express')
const { body } = require('express-validator')
const router   = express.Router()

const {
  getAll, getOne, create, update, remove,
} = require('../controllers/categoryController')
const { protect, authorize } = require('../middleware/auth')
const validate = require('../middleware/validate')

const categoryRules = [
  body('id').trim().notEmpty().withMessage('Category id is required'),
  body('name').trim().notEmpty().withMessage('Name is required'),
]

// @route  GET /api/categories
// @access Public
router.get('/', getAll)

// @route  GET /api/categories/:id
// @access Public
router.get('/:id', getOne)

// @route  POST /api/categories
// @access Private / admin
router.post('/', protect, authorize('admin'), categoryRules, validate, create)

// @route  PUT /api/categories/:id
// @access Private / admin
router.put('/:id', protect, authorize('admin'), validate, update)

// @route  DELETE /api/categories/:id
// @access Private / admin
router.delete('/:id', protect, authorize('admin'), remove)

module.exports = router
