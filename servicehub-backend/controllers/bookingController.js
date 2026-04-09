const Booking  = require('../models/Booking')
const Service  = require('../models/Service')
const Provider = require('../models/Provider')

// ─── GET /api/bookings  [protected — returns current user's bookings] ──
exports.getMyBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query
    const filter = { userId: req.user._id }
    if (status) filter.status = status

    const [bookings, total] = await Promise.all([
      Booking.find(filter).sort('-createdAt').skip((page - 1) * limit).limit(+limit),
      Booking.countDocuments(filter),
    ])

    res.json({ success: true, count: bookings.length, total, data: bookings })
  } catch (err) { next(err) }
}

// ─── GET /api/bookings/:id  [protected] ──────────────────
exports.getOne = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('serviceId', 'title emoji category')
      .populate('providerId', 'name initials')
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' })

    const isOwner    = booking.userId.toString() === req.user._id.toString()
    const isProvider = req.user.providerId?.toString() === booking.providerId?._id?.toString()
    if (!isOwner && !isProvider && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' })
    }

    res.json({ success: true, data: booking })
  } catch (err) { next(err) }
}

// ─── POST /api/bookings  [protected — customer] ──────────
exports.create = async (req, res, next) => {
  try {
    const { serviceId, date, time, address, contactName, contactPhone, notes } = req.body

    const service = await Service.findById(serviceId)
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' })
    if (!service.isActive) return res.status(400).json({ success: false, message: 'Service is not available' })

    const booking = await Booking.create({
      userId:        req.user._id,
      serviceId:     service._id,
      providerId:    service.providerId,
      serviceName:   service.title,
      serviceEmoji:  service.emoji,
      providerName:  service.providerName,
      date, time, address,
      contactName:   contactName || req.user.name,
      contactPhone:  contactPhone || req.user.phone || '',
      notes:         notes || '',
      price:         service.price,
      status:        'confirmed',
      paymentStatus: 'paid',     // mock payment always succeeds
    })

    res.status(201).json({ success: true, data: booking })
  } catch (err) { next(err) }
}

// ─── PUT /api/bookings/:id/status  [protected] ───────────
exports.updateStatus = async (req, res, next) => {
  try {
    const { status, cancellationReason } = req.body
    const ALLOWED = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled']

    if (!ALLOWED.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' })
    }

    const booking = await Booking.findById(req.params.id)
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' })

    const isOwner    = booking.userId.toString() === req.user._id.toString()
    const isProvider = req.user.providerId?.toString() === booking.providerId?.toString()
    if (!isOwner && !isProvider && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' })
    }

    booking.status = status
    if (cancellationReason) booking.cancellationReason = cancellationReason

    // When completed: update provider earnings
    if (status === 'completed') {
      await Provider.findByIdAndUpdate(booking.providerId, {
        $inc: {
          jobsCompleted:  1,
          earningsTotal:  booking.price,
          earningsMonth:  booking.price,
          earningsWeek:   booking.price,
          earningsToday:  booking.price,
        },
      })
    }

    await booking.save()
    res.json({ success: true, data: booking })
  } catch (err) { next(err) }
}

// ─── DELETE /api/bookings/:id  [admin] ───────────────────
exports.remove = async (req, res, next) => {
  try {
    await Booking.findByIdAndDelete(req.params.id)
    res.json({ success: true, message: 'Booking deleted' })
  } catch (err) { next(err) }
}

// ─── GET /api/bookings/provider  [protected — provider] ──
exports.getProviderBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query
    const filter = { providerId: req.user.providerId }
    if (status) filter.status = status

    const [bookings, total] = await Promise.all([
      Booking.find(filter).sort('-createdAt').skip((page - 1) * limit).limit(+limit),
      Booking.countDocuments(filter),
    ])
    res.json({ success: true, count: bookings.length, total, data: bookings })
  } catch (err) { next(err) }
}
