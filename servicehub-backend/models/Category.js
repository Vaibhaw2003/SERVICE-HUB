const mongoose = require('mongoose')

const categorySchema = new mongoose.Schema(
  {
    id:    { type: String, required: true, unique: true }, // 'cleaning', 'plumbing' …
    name:  { type: String, required: true, trim: true },
    icon:  { type: String, default: '🏠' },
    count: { type: Number, default: 0 },
    color: { type: String, default: '' },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Category', categorySchema)
