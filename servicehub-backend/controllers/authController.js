const jwt      = require('jsonwebtoken')
const User     = require('../models/User')
const Provider = require('../models/Provider')

/** Generate signed JWT */
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' })

/** Send token response */
const sendToken = (user, statusCode, res) => {
  const token = signToken(user._id)
  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id:       user._id,
      name:     user.name,
      email:    user.email,
      role:     user.role,
      initials: user.initials,
      phone:    user.phone,
      address:  user.address,
      providerId: user.providerId,
    },
  })
}

// ─── POST /api/auth/register ───────────────────────────────
exports.register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, role = 'customer', phone = '' } = req.body

    const name = `${firstName.trim()} ${lastName.trim()}`

    // Check duplicate email
    const existing = await User.findOne({ email: email.toLowerCase() })
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email already registered' })
    }

    const user = await User.create({ name, email, password, role, phone })

    // If registering as provider, create the Provider record too
    if (role === 'provider') {
      const provider = await Provider.create({
        userId:   user._id,
        name:     user.name,
        initials: user.initials,
      })
      user.providerId = provider._id
      await user.save()
    }

    sendToken(user, 201, res)
  } catch (err) {
    next(err)
  }
}

// ─── POST /api/auth/login ──────────────────────────────────
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' })
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password')
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' })
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account is deactivated' })
    }

    sendToken(user, 200, res)
  } catch (err) {
    next(err)
  }
}

// ─── GET /api/auth/me ─────────────────────────────────────
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('providerId')
    res.json({ success: true, user })
  } catch (err) {
    next(err)
  }
}

// ─── PUT /api/auth/me ─────────────────────────────────────
exports.updateMe = async (req, res, next) => {
  try {
    const { name, phone, address } = req.body
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, address },
      { new: true, runValidators: true }
    )
    res.json({ success: true, user })
  } catch (err) {
    next(err)
  }
}

// ─── PUT /api/auth/change-password ────────────────────────
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body
    const user = await User.findById(req.user._id).select('+password')

    if (!(await user.matchPassword(currentPassword))) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' })
    }

    user.password = newPassword
    await user.save()

    sendToken(user, 200, res)
  } catch (err) {
    next(err)
  }
}
