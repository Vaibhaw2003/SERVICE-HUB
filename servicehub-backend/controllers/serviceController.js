const Service  = require('../models/Service')
const Category = require('../models/Category')

// ─── GET /api/services ────────────────────────────────────
exports.getAll = async (req, res, next) => {
  try {
    const { category, search, maxPrice, minRating, popular, sort = '-rating', page = 1, limit = 20 } = req.query

    const filter = { isActive: true }

    if (category && category !== 'All') filter.category = category
    if (maxPrice) filter.price = { $lte: +maxPrice }
    if (minRating) filter.rating = { $gte: +minRating }
    if (popular === 'true') filter.popular = true

    // Full-text search
    if (search) {
      filter.$text = { $search: search }
    }

    const skip = (page - 1) * limit
    const [services, total] = await Promise.all([
      Service.find(filter).sort(sort).skip(+skip).limit(+limit),
      Service.countDocuments(filter),
    ])

    res.json({
      success: true,
      count:   services.length,
      total,
      page:    +page,
      pages:   Math.ceil(total / limit),
      data:    services,
    })
  } catch (err) { next(err) }
}

// ─── GET /api/services/:id ────────────────────────────────
exports.getOne = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id).populate('providerId')
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' })
    res.json({ success: true, data: service })
  } catch (err) { next(err) }
}

// ─── GET /api/services/featured ──────────────────────────
exports.getFeatured = async (req, res, next) => {
  try {
    const services = await Service.find({ popular: true, isActive: true }).sort('-rating').limit(8)
    res.json({ success: true, count: services.length, data: services })
  } catch (err) { next(err) }
}

// ─── POST /api/services  [admin | provider] ───────────────
exports.create = async (req, res, next) => {
  try {
    const service = await Service.create(req.body)
    // Bump category count
    await Category.findOneAndUpdate({ id: service.categoryId }, { $inc: { count: 1 } })
    res.status(201).json({ success: true, data: service })
  } catch (err) { next(err) }
}

// ─── PUT /api/services/:id  [admin | provider] ────────────
exports.update = async (req, res, next) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' })
    res.json({ success: true, data: service })
  } catch (err) { next(err) }
}

// ─── DELETE /api/services/:id  [admin] ────────────────────
exports.remove = async (req, res, next) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true })
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' })
    await Category.findOneAndUpdate({ id: service.categoryId }, { $inc: { count: -1 } })
    res.json({ success: true, message: 'Service deactivated' })
  } catch (err) { next(err) }
}
