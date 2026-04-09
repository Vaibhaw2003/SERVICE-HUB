const Review  = require('../models/Review')
const Booking = require('../models/Booking')
const Service = require('../models/Service')

// ─── GET /api/services/:serviceId/reviews ────────────────
exports.getByService = async (req, res, next) => {
  try {
    const reviews = await Review.find({ serviceId: req.params.serviceId }).sort('-createdAt')
    res.json({ success: true, count: reviews.length, data: reviews })
  } catch (err) { next(err) }
}

// ─── POST /api/services/:serviceId/reviews  [protected] ──
exports.create = async (req, res, next) => {
  try {
    const { rating, comment, bookingId } = req.body
    const serviceId = req.params.serviceId

    // Verify service exists
    const service = await Service.findById(serviceId)
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' })

    // If bookingId provided, verify it belongs to this user and is completed
    if (bookingId) {
      const booking = await Booking.findById(bookingId)
      if (!booking || booking.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Booking not found or not yours' })
      }
      if (booking.reviewed) {
        return res.status(400).json({ success: false, message: 'You already reviewed this booking' })
      }
    }

    const review = await Review.create({
      serviceId,
      userId:         req.user._id,
      bookingId:      bookingId || null,
      authorName:     req.user.name,
      authorInitials: req.user.initials,
      rating,
      comment,
    })

    // Mark booking as reviewed
    if (bookingId) {
      await Booking.findByIdAndUpdate(bookingId, { reviewed: true, reviewId: review._id })
    }

    res.status(201).json({ success: true, data: review })
  } catch (err) { next(err) }
}

// ─── PUT /api/reviews/:id/helpful  [protected] ───────────
exports.markHelpful = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id)
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' })

    const uid  = req.user._id.toString()
    const already = review.helpfulBy.map(id => id.toString()).includes(uid)

    if (already) {
      // Toggle off
      review.helpful   -= 1
      review.helpfulBy  = review.helpfulBy.filter(id => id.toString() !== uid)
    } else {
      review.helpful   += 1
      review.helpfulBy.push(req.user._id)
    }

    await review.save()
    res.json({ success: true, helpful: review.helpful, voted: !already })
  } catch (err) { next(err) }
}

// ─── DELETE /api/reviews/:id  [admin | review owner] ─────
exports.remove = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id)
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' })

    const isOwner = review.userId.toString() === req.user._id.toString()
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' })
    }

    await review.deleteOne()
    res.json({ success: true, message: 'Review deleted' })
  } catch (err) { next(err) }
}
