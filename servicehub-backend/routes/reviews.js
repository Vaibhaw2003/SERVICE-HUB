const express = require('express')
const router  = express.Router()

const { markHelpful, remove } = require('../controllers/reviewController')
const { protect } = require('../middleware/auth')

// @route  PUT /api/reviews/:id/helpful
// @access Private
router.put('/:id/helpful', protect, markHelpful)

// @route  DELETE /api/reviews/:id
// @access Private (owner or admin)
router.delete('/:id', protect, remove)

module.exports = router
