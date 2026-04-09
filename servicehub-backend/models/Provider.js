const mongoose = require('mongoose')

const providerSchema = new mongoose.Schema(
  {
    userId:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    name:           { type: String, required: true, trim: true },
    initials:       { type: String, default: '' },
    bio:            { type: String, default: '', maxlength: 500 },
    skills:         [{ type: String, trim: true }],
    categoryIds:    [{ type: String }],           // e.g. ['cleaning', 'hvac']
    rating:         { type: Number, default: 0, min: 0, max: 5 },
    reviewCount:    { type: Number, default: 0 },
    jobsCompleted:  { type: Number, default: 0 },
    verified:       { type: Boolean, default: false },
    available:      { type: Boolean, default: true },
    // Earnings summary (denormalized for dashboard speed)
    earningsToday:  { type: Number, default: 0 },
    earningsWeek:   { type: Number, default: 0 },
    earningsMonth:  { type: Number, default: 0 },
    earningsTotal:  { type: Number, default: 0 },
    // Monthly earnings history [{month:'Jan',amount:4890}, ...]
    earningsHistory: [
      {
        month:  { type: String },
        year:   { type: Number },
        amount: { type: Number, default: 0 },
      },
    ],
  },
  { timestamps: true }
)

module.exports = mongoose.model('Provider', providerSchema)
