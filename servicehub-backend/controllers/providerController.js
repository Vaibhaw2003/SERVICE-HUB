const Provider = require('../models/Provider')
const Service  = require('../models/Service')
const Booking  = require('../models/Booking')

// GET /api/providers
exports.getAll = async (req, res, next) => {
  try {
    const providers = await Provider.find({ verified: true }).sort('-rating')
    res.json({ success: true, count: providers.length, data: providers })
  } catch (err) { next(err) }
}

// GET /api/providers/:id
exports.getOne = async (req, res, next) => {
  try {
    const provider = await Provider.findById(req.params.id)
    if (!provider) return res.status(404).json({ success: false, message: 'Provider not found' })
    res.json({ success: true, data: provider })
  } catch (err) { next(err) }
}

// GET /api/providers/:id/services
exports.getServices = async (req, res, next) => {
  try {
    const services = await Service.find({ providerId: req.params.id, isActive: true })
    res.json({ success: true, count: services.length, data: services })
  } catch (err) { next(err) }
}

// GET /api/providers/me/dashboard  [protected — provider]
exports.getDashboard = async (req, res, next) => {
  try {
    const provider = await Provider.findById(req.user.providerId)
    if (!provider) return res.status(404).json({ success: false, message: 'Provider profile not found' })

    const [pending, confirmed, completed] = await Promise.all([
      Booking.find({ providerId: provider._id, status: 'pending'   }).sort('-createdAt').limit(10),
      Booking.find({ providerId: provider._id, status: 'confirmed' }).sort('-createdAt').limit(10),
      Booking.find({ providerId: provider._id, status: 'completed' }).sort('-createdAt').limit(10),
    ])

    res.json({
      success: true,
      data: {
        provider,
        earnings: {
          today:   provider.earningsToday,
          week:    provider.earningsWeek,
          month:   provider.earningsMonth,
          total:   provider.earningsTotal,
          monthly: provider.earningsHistory,
        },
        jobs: { pending, confirmed, completed },
      },
    })
  } catch (err) { next(err) }
}

// PUT /api/providers/me  [protected — provider]
exports.updateMe = async (req, res, next) => {
  try {
    const { bio, skills, available } = req.body
    const provider = await Provider.findByIdAndUpdate(
      req.user.providerId,
      { bio, skills, available },
      { new: true, runValidators: true }
    )
    res.json({ success: true, data: provider })
  } catch (err) { next(err) }
}
