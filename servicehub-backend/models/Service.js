const mongoose = require('mongoose')

const serviceSchema = new mongoose.Schema(
  {
    title:            { type: String, required: true, trim: true, maxlength: 120 },
    description:      { type: String, required: true, maxlength: 1000 },
    categoryId:       { type: String, required: true },          // 'cleaning', 'plumbing' …
    category:         { type: String, required: true },          // display name
    providerId:       { type: mongoose.Schema.Types.ObjectId, ref: 'Provider', required: true },
    providerName:     { type: String, default: '' },
    providerInitials: { type: String, default: '' },
    price:            { type: Number, required: true, min: 0 },
    priceUnit:        { type: String, default: 'hr', enum: ['hr', 'visit', 'day', 'job'] },
    rating:           { type: Number, default: 0, min: 0, max: 5 },
    reviewCount:      { type: Number, default: 0 },
    duration:         { type: String, default: '' },
    emoji:            { type: String, default: '🏠' },
    popular:          { type: Boolean, default: false },
    features:         [{ type: String }],
    tags:             [{ type: String, lowercase: true }],
    isActive:         { type: Boolean, default: true },
  },
  { timestamps: true }
)

// Text index for full-text search
serviceSchema.index({ title: 'text', description: 'text', tags: 'text' })
serviceSchema.index({ categoryId: 1, rating: -1 })
serviceSchema.index({ popular: -1, rating: -1 })

module.exports = mongoose.model('Service', serviceSchema)
