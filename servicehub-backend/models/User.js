const mongoose = require('mongoose')
const bcrypt   = require('bcryptjs')

const userSchema = new mongoose.Schema(
  {
    name:      { type: String, required: true, trim: true, maxlength: 80 },
    email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:  { type: String, required: true, minlength: 8, select: false },
    phone:     { type: String, default: '' },
    address:   { type: String, default: '' },
    initials:  { type: String, default: '' },
    role:      { type: String, enum: ['customer', 'provider', 'admin'], default: 'customer' },
    avatar:    { type: String, default: '' },
    isActive:  { type: Boolean, default: true },
    // Provider-specific (populated if role === 'provider')
    providerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Provider', default: null },
  },
  { timestamps: true }
)

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  const salt = await bcrypt.genSalt(12)
  this.password = await bcrypt.hash(this.password, salt)
  // Auto-generate initials
  if (!this.initials && this.name) {
    this.initials = this.name
      .trim().split(/\s+/)
      .map(w => w[0]).slice(0, 2).join('').toUpperCase()
  }
  next()
})

// Compare password
userSchema.methods.matchPassword = async function (plain) {
  return bcrypt.compare(plain, this.password)
}

// Strip password from JSON output
userSchema.methods.toJSON = function () {
  const obj = this.toObject()
  delete obj.password
  return obj
}

module.exports = mongoose.model('User', userSchema)
