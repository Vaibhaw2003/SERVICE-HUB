const mongoose = require('mongoose')

const bookingSchema = new mongoose.Schema(
  {
    // Human-readable booking number e.g. BK0042
    bookingNumber: { type: String, unique: true },

    userId:        { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true },
    serviceId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Service',  required: true },
    providerId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Provider', required: true },

    // Denormalized for fast reads
    serviceName:   { type: String, default: '' },
    serviceEmoji:  { type: String, default: '' },
    providerName:  { type: String, default: '' },

    date:     { type: String, required: true },   // 'Jan 20, 2025'
    time:     { type: String, required: true },   // '10:00 AM'
    address:  { type: String, required: true },

    // Contact info captured at booking time
    contactName:  { type: String, default: '' },
    contactPhone: { type: String, default: '' },
    notes:        { type: String, default: '' },

    price:        { type: Number, required: true },
    platformFee:  { type: Number, default: 4.99 },
    totalAmount:  { type: Number },

    status: {
      type:    String,
      enum:    ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'],
      default: 'pending',
    },

    // Payment
    paymentStatus: { type: String, enum: ['unpaid', 'paid', 'refunded'], default: 'unpaid' },
    paymentRef:    { type: String, default: '' },

    // Review link
    reviewId: { type: mongoose.Schema.Types.ObjectId, ref: 'Review', default: null },
    reviewed: { type: Boolean, default: false },

    cancellationReason: { type: String, default: '' },
  },
  { timestamps: true }
)

// Auto-generate bookingNumber and totalAmount
bookingSchema.pre('save', async function (next) {
  if (!this.bookingNumber) {
    const count = await this.constructor.countDocuments()
    this.bookingNumber = `BK${String(count + 1).padStart(4, '0')}`
  }
  if (!this.totalAmount) {
    this.totalAmount = +(this.price + this.platformFee).toFixed(2)
  }
  next()
})

bookingSchema.index({ userId: 1,    createdAt: -1 })
bookingSchema.index({ providerId: 1, status: 1 })

module.exports = mongoose.model('Booking', bookingSchema)
