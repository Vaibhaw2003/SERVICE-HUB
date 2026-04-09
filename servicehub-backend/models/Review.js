const mongoose = require('mongoose')

const reviewSchema = new mongoose.Schema(
  {
    serviceId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Service',  required: true },
    userId:         { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true },
    bookingId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Booking',  default: null },
    authorName:     { type: String, required: true },
    authorInitials: { type: String, default: '' },
    rating:         { type: Number, required: true, min: 1, max: 5 },
    comment:        { type: String, required: true, maxlength: 1000 },
    helpful:        { type: Number, default: 0 },
    helpfulBy:      [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // prevent double-vote
  },
  { timestamps: true }
)

// One review per user per service
reviewSchema.index({ serviceId: 1, userId: 1 }, { unique: true })

// After saving a review, update the service's avg rating + reviewCount
reviewSchema.post('save', async function () {
  const Service = require('./Service')
  const stats = await this.constructor.aggregate([
    { $match: { serviceId: this.serviceId } },
    { $group: { _id: '$serviceId', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ])
  if (stats.length) {
    await Service.findByIdAndUpdate(this.serviceId, {
      rating:      Math.round(stats[0].avgRating * 10) / 10,
      reviewCount: stats[0].count,
    })
  }
})

module.exports = mongoose.model('Review', reviewSchema)
