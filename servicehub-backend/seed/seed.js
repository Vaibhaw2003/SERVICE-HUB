/**
 * Seeder — populates MongoDB with the same data used in the frontend mock.
 *
 *   npm run seed          → insert data
 *   npm run unseed        → drop collections
 *   node seed/seed.js --drop → drop only
 */

require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt   = require('bcryptjs')

const connectDB  = require('../config/db')
const User       = require('../models/User')
const Provider   = require('../models/Provider')
const Category   = require('../models/Category')
const Service    = require('../models/Service')
const Review     = require('../models/Review')
const Booking    = require('../models/Booking')

// ─── Seed data (mirrors src/lib/data.js) ──────────────────

const categoriesSeed = [
  { id: 'cleaning',   name: 'Cleaning',     icon: '🧹', count: 48, color: 'bg-blue-50 text-blue-600' },
  { id: 'plumbing',   name: 'Plumbing',     icon: '🔧', count: 32, color: 'bg-orange-50 text-orange-600' },
  { id: 'gardening',  name: 'Gardening',    icon: '🌿', count: 27, color: 'bg-green-50 text-green-600' },
  { id: 'electrical', name: 'Electrical',   icon: '⚡', count: 19, color: 'bg-yellow-50 text-yellow-600' },
  { id: 'painting',   name: 'Painting',     icon: '🎨', count: 22, color: 'bg-purple-50 text-purple-600' },
  { id: 'hvac',       name: 'HVAC',         icon: '❄️', count: 15, color: 'bg-cyan-50 text-cyan-600' },
  { id: 'pest',       name: 'Pest Control', icon: '🏡', count: 11, color: 'bg-red-50 text-red-600' },
  { id: 'moving',     name: 'Moving',       icon: '📦', count: 18, color: 'bg-indigo-50 text-indigo-600' },
]

const usersSeed = [
  // Demo customer
  {
    name: 'Alex Johnson', email: 'alex@example.com', password: 'password123',
    phone: '+1 (555) 012-3456', address: '123 Oak Street, New York, NY 10001',
    role: 'customer', initials: 'AJ',
  },
  // Admin
  {
    name: 'Admin User', email: 'admin@servicehub.com', password: 'admin1234',
    role: 'admin', initials: 'AU',
  },
  // Provider users
  { name: 'Maria Garcia',   email: 'maria@example.com',  password: 'password123', role: 'provider', initials: 'MG' },
  { name: 'John Delacroix', email: 'john@example.com',   password: 'password123', role: 'provider', initials: 'JD' },
  { name: 'Ana Souza',      email: 'ana@example.com',    password: 'password123', role: 'provider', initials: 'AS' },
  { name: 'David Kim',      email: 'david@example.com',  password: 'password123', role: 'provider', initials: 'DK' },
  { name: 'Sarah Lawson',   email: 'sarah@example.com',  password: 'password123', role: 'provider', initials: 'SL' },
  { name: 'Mike Rivera',    email: 'mike@example.com',   password: 'password123', role: 'provider', initials: 'MR' },
]

// Raw provider details keyed by email (to link with inserted users)
const providerDetails = {
  'maria@example.com': {
    bio: 'Professional cleaner with 8+ years of experience.',
    skills: ['Deep Cleaning', 'Carpet Cleaning', 'Office Cleaning'],
    rating: 4.9, jobsCompleted: 342, verified: true,
    categoryIds: ['cleaning', 'pest'],
    earningsToday: 240, earningsWeek: 1240, earningsMonth: 4890, earningsTotal: 28450,
    earningsHistory: [
      { month: 'Aug', year: 2024, amount: 2100 }, { month: 'Sep', year: 2024, amount: 3400 },
      { month: 'Oct', year: 2024, amount: 2900 }, { month: 'Nov', year: 2024, amount: 4200 },
      { month: 'Dec', year: 2024, amount: 3800 }, { month: 'Jan', year: 2025, amount: 4890 },
    ],
  },
  'john@example.com': {
    bio: 'Licensed plumber, specializing in residential repairs.',
    skills: ['Leak Repair', 'Pipe Replacement', 'Drain Cleaning'],
    rating: 4.7, jobsCompleted: 218, verified: true, categoryIds: ['plumbing'],
    earningsToday: 130, earningsWeek: 650, earningsMonth: 2800, earningsTotal: 14200,
    earningsHistory: [
      { month: 'Aug', year: 2024, amount: 1200 }, { month: 'Sep', year: 2024, amount: 1800 },
      { month: 'Oct', year: 2024, amount: 2100 }, { month: 'Nov', year: 2024, amount: 2400 },
      { month: 'Dec', year: 2024, amount: 2600 }, { month: 'Jan', year: 2025, amount: 2800 },
    ],
  },
  'ana@example.com': {
    bio: 'Award-winning landscape designer and horticulturist.',
    skills: ['Landscaping', 'Lawn Care', 'Seasonal Planting'],
    rating: 4.9, jobsCompleted: 501, verified: true, categoryIds: ['gardening', 'moving'],
    earningsToday: 90, earningsWeek: 450, earningsMonth: 1800, earningsTotal: 22600,
    earningsHistory: [
      { month: 'Aug', year: 2024, amount: 1400 }, { month: 'Sep', year: 2024, amount: 1600 },
      { month: 'Oct', year: 2024, amount: 1500 }, { month: 'Nov', year: 2024, amount: 1900 },
      { month: 'Dec', year: 2024, amount: 1700 }, { month: 'Jan', year: 2025, amount: 1800 },
    ],
  },
  'david@example.com': {
    bio: 'Certified electrician for residential & light commercial.',
    skills: ['Wiring', 'Panel Upgrades', 'EV Charger Install'],
    rating: 4.6, jobsCompleted: 189, verified: true, categoryIds: ['electrical'],
    earningsToday: 190, earningsWeek: 950, earningsMonth: 3900, earningsTotal: 18900,
    earningsHistory: [
      { month: 'Aug', year: 2024, amount: 2100 }, { month: 'Sep', year: 2024, amount: 2500 },
      { month: 'Oct', year: 2024, amount: 2900 }, { month: 'Nov', year: 2024, amount: 3200 },
      { month: 'Dec', year: 2024, amount: 3600 }, { month: 'Jan', year: 2025, amount: 3900 },
    ],
  },
  'sarah@example.com': {
    bio: 'Professional painter with an eye for detail.',
    skills: ['Interior Painting', 'Exterior', 'Wallpaper Removal'],
    rating: 4.8, jobsCompleted: 276, verified: true, categoryIds: ['painting'],
    earningsToday: 240, earningsWeek: 1200, earningsMonth: 4800, earningsTotal: 33100,
    earningsHistory: [
      { month: 'Aug', year: 2024, amount: 3100 }, { month: 'Sep', year: 2024, amount: 3600 },
      { month: 'Oct', year: 2024, amount: 4000 }, { month: 'Nov', year: 2024, amount: 4200 },
      { month: 'Dec', year: 2024, amount: 4500 }, { month: 'Jan', year: 2025, amount: 4800 },
    ],
  },
  'mike@example.com': {
    bio: 'HVAC technician with 10+ years of service.',
    skills: ['AC Repair', 'Heating', 'Duct Cleaning'],
    rating: 4.7, jobsCompleted: 155, verified: true, categoryIds: ['hvac'],
    earningsToday: 150, earningsWeek: 750, earningsMonth: 3000, earningsTotal: 12400,
    earningsHistory: [
      { month: 'Aug', year: 2024, amount: 900  }, { month: 'Sep', year: 2024, amount: 1200 },
      { month: 'Oct', year: 2024, amount: 1600 }, { month: 'Nov', year: 2024, amount: 2200 },
      { month: 'Dec', year: 2024, amount: 2600 }, { month: 'Jan', year: 2025, amount: 3000 },
    ],
  },
}

// ─── Main ──────────────────────────────────────────────────

async function dropCollections() {
  console.log('🗑️  Dropping collections…')
  await Promise.all([
    User.deleteMany(),
    Provider.deleteMany(),
    Category.deleteMany(),
    Service.deleteMany(),
    Review.deleteMany(),
    Booking.deleteMany(),
  ])
  console.log('✅  Collections cleared')
}

async function seed() {
  await connectDB()

  if (process.argv.includes('--drop')) {
    await dropCollections()
    process.exit(0)
  }

  await dropCollections()

  // 1. Categories
  console.log('🌱  Seeding categories…')
  await Category.insertMany(categoriesSeed)

  // 2. Users (password hashed via pre-save hook)
  console.log('🌱  Seeding users…')
  const createdUsers = {}
  for (const u of usersSeed) {
    const user = await User.create(u)
    createdUsers[u.email] = user
  }

  // 3. Providers
  console.log('🌱  Seeding providers…')
  const providerMap = {}   // email → Provider doc
  for (const [email, details] of Object.entries(providerDetails)) {
    const user = createdUsers[email]
    const provider = await Provider.create({
      userId:   user._id,
      name:     user.name,
      initials: user.initials,
      ...details,
    })
    // Link user → provider
    await User.findByIdAndUpdate(user._id, { providerId: provider._id })
    providerMap[email] = provider
  }

  // 4. Services
  console.log('🌱  Seeding services…')
  const servicesSeed = [
    {
      title: 'Deep House Cleaning',
      description: 'Professional deep cleaning covering all rooms, appliances, and hard-to-reach areas using eco-friendly products. Includes kitchen degreasing, bathroom sanitization, and window cleaning.',
      categoryId: 'cleaning', category: 'Cleaning',
      providerEmail: 'maria@example.com', providerName: 'Maria Garcia', providerInitials: 'MG',
      price: 89, priceUnit: 'hr', rating: 4.8, reviewCount: 124,
      duration: '3–4 hrs', emoji: '🏠', popular: true,
      features: ['All supplies included', 'Eco-friendly products', 'Deep scrub bathrooms', 'Kitchen degreasing', 'Window cleaning', '30-day guarantee'],
      tags: ['cleaning', 'home', 'deep clean'],
    },
    {
      title: 'Plumbing Repair',
      description: 'Expert plumbing repairs for residential and commercial spaces. Leak detection, pipe replacement, drain cleaning, and fixture installation handled by a licensed professional.',
      categoryId: 'plumbing', category: 'Plumbing',
      providerEmail: 'john@example.com', providerName: 'John Delacroix', providerInitials: 'JD',
      price: 65, priceUnit: 'hr', rating: 4.7, reviewCount: 89,
      duration: '1–2 hrs', emoji: '🔧', popular: false,
      features: ['Licensed & insured', 'Same-day service', 'Parts warranty 90 days', 'Free estimate', 'Emergency callouts', 'Leak detection'],
      tags: ['plumbing', 'repair', 'leak'],
    },
    {
      title: 'Garden Landscaping',
      description: 'Transform your outdoor space with professional landscaping, lawn care, hedging, seasonal planting, and irrigation setup. We make gardens that impress.',
      categoryId: 'gardening', category: 'Gardening',
      providerEmail: 'ana@example.com', providerName: 'Ana Souza', providerInitials: 'AS',
      price: 45, priceUnit: 'hr', rating: 4.9, reviewCount: 201,
      duration: '2–3 hrs', emoji: '🌿', popular: true,
      features: ['Lawn mowing & edging', 'Hedge trimming', 'Seasonal planting', 'Irrigation setup', 'Weed removal', 'Landscape design'],
      tags: ['garden', 'landscaping', 'outdoor'],
    },
    {
      title: 'Electrical Wiring',
      description: 'Licensed electrician available for wiring, outlet installation, panel upgrades, and all residential electrical repairs. Safety certified and fully insured.',
      categoryId: 'electrical', category: 'Electrical',
      providerEmail: 'david@example.com', providerName: 'David Kim', providerInitials: 'DK',
      price: 95, priceUnit: 'hr', rating: 4.6, reviewCount: 67,
      duration: '2–4 hrs', emoji: '⚡', popular: false,
      features: ['Licensed electrician', 'Panel upgrades', 'Outlet installation', 'Safety inspection', 'EV charger setup', 'Smart home wiring'],
      tags: ['electrical', 'wiring', 'repair'],
    },
    {
      title: 'Interior Painting',
      description: 'Professional interior painting with premium paints. Includes all prep work, taping, priming, two coats, and full cleanup. Walls left smooth and vibrant.',
      categoryId: 'painting', category: 'Painting',
      providerEmail: 'sarah@example.com', providerName: 'Sarah Lawson', providerInitials: 'SL',
      price: 120, priceUnit: 'hr', rating: 4.8, reviewCount: 156,
      duration: '4–6 hrs', emoji: '🎨', popular: true,
      features: ['Premium paints', 'Full prep & taping', 'Two-coat coverage', 'Color consultation', 'Furniture protection', 'Cleanup included'],
      tags: ['painting', 'interior', 'home improvement'],
    },
    {
      title: 'AC Repair & Service',
      description: 'AC diagnosis, deep cleaning, refrigerant top-up, and annual maintenance to keep your system running efficiently through the hottest months.',
      categoryId: 'hvac', category: 'HVAC',
      providerEmail: 'mike@example.com', providerName: 'Mike Rivera', providerInitials: 'MR',
      price: 75, priceUnit: 'hr', rating: 4.7, reviewCount: 93,
      duration: '1–3 hrs', emoji: '❄️', popular: false,
      features: ['Full diagnostic', 'Filter replacement', 'Refrigerant check', 'Coil cleaning', 'Thermostat calibration', 'Annual maintenance plan'],
      tags: ['hvac', 'ac', 'cooling'],
    },
    {
      title: 'Pest Control',
      description: 'Safe and effective pest control for insects, rodents, and other unwanted guests. Child and pet safe treatments applied by a certified technician.',
      categoryId: 'pest', category: 'Pest Control',
      providerEmail: 'maria@example.com', providerName: 'Maria Garcia', providerInitials: 'MG',
      price: 55, priceUnit: 'visit', rating: 4.5, reviewCount: 78,
      duration: '1–2 hrs', emoji: '🏡', popular: false,
      features: ['Certified technician', 'Child & pet safe', 'Interior & exterior', 'Follow-up visit included', 'Prevention tips', '60-day guarantee'],
      tags: ['pest', 'insects', 'rodents'],
    },
    {
      title: 'Moving & Packing',
      description: 'Full-service moving and packing with professional movers, padded trucks, and full insurance coverage. Local and long-distance moves handled with care.',
      categoryId: 'moving', category: 'Moving',
      providerEmail: 'ana@example.com', providerName: 'Ana Souza', providerInitials: 'AS',
      price: 150, priceUnit: 'hr', rating: 4.9, reviewCount: 312,
      duration: '4–8 hrs', emoji: '📦', popular: true,
      features: ['Professional crew', 'Padded trucks', 'Full insurance', 'Furniture disassembly', 'Long-distance moves', 'Packing supplies'],
      tags: ['moving', 'packing', 'relocation'],
    },
  ]

  const serviceMap = {}   // title → Service doc
  for (const s of servicesSeed) {
    const { providerEmail, ...rest } = s
    const provider = providerMap[providerEmail]
    const svc = await Service.create({ ...rest, providerId: provider._id })
    serviceMap[s.title] = svc
  }

  // 5. Reviews (linked to customer Alex)
  console.log('🌱  Seeding reviews…')
  const alexUser = createdUsers['alex@example.com']
  const reviewsSeed = [
    { serviceTitle: 'Deep House Cleaning', authorName: 'Emma Wilson',    initials: 'EW', rating: 5, comment: 'Absolutely amazing! The team was professional, thorough, and left my home spotless. Will book again for sure!', helpful: 24 },
    { serviceTitle: 'Deep House Cleaning', authorName: 'James Thornton', initials: 'JT', rating: 5, comment: 'Very impressed with the quality of work. Arrived on time, explained everything, and finished ahead of schedule.',  helpful: 18 },
    { serviceTitle: 'Deep House Cleaning', authorName: 'Priya Mehta',    initials: 'PM', rating: 4, comment: 'Great service overall. The provider was friendly and skilled. Minor hiccup with scheduling but resolved quickly.',   helpful: 9  },
    { serviceTitle: 'Garden Landscaping',  authorName: 'Carlos Ruiz',    initials: 'CR', rating: 5, comment: 'Ana transformed our backyard into something incredible. Attention to detail is unmatched. Highly recommended.',    helpful: 31 },
    { serviceTitle: 'Interior Painting',   authorName: 'Lily Chen',      initials: 'LC', rating: 5, comment: 'Sarah and her team did an outstanding job painting our living room. Clean lines, no drips, perfect finish.',       helpful: 21 },
    { serviceTitle: 'Plumbing Repair',     authorName: 'Tom Harrington', initials: 'TH', rating: 4, comment: 'John fixed a nasty leak under our kitchen sink in under an hour. Fair price and very knowledgeable.',             helpful: 14 },
  ]

  // We need unique userId per review — use Alex for first review per service, create ghost users for others
  const reviewUserCache = {}
  for (const r of reviewsSeed) {
    const svc = serviceMap[r.serviceTitle]
    if (!svc) continue

    let userId
    const cacheKey = r.authorName
    if (reviewUserCache[cacheKey]) {
      userId = reviewUserCache[cacheKey]
    } else {
      // Create a minimal ghost user so the unique index is satisfied
      const ghost = await User.create({
        name:     r.authorName,
        initials: r.initials,
        email:    `${r.authorName.toLowerCase().replace(/\s+/g, '.')}@review.local`,
        password: 'ghostpass123',
        role:     'customer',
      })
      userId = ghost._id
      reviewUserCache[cacheKey] = ghost._id
    }

    await Review.create({
      serviceId:      svc._id,
      userId,
      authorName:     r.authorName,
      authorInitials: r.initials,
      rating:         r.rating,
      comment:        r.comment,
      helpful:        r.helpful,
    })
  }

  // 6. Bookings (for Alex)
  console.log('🌱  Seeding bookings…')
  const bookingsSeed = [
    { serviceTitle: 'Deep House Cleaning', date: 'Jan 15, 2025', time: '10:00 AM', status: 'confirmed',  price: 89  },
    { serviceTitle: 'Garden Landscaping',  date: 'Jan 8, 2025',  time: '9:00 AM',  status: 'completed', price: 45  },
    { serviceTitle: 'AC Repair & Service', date: 'Dec 28, 2024', time: '2:00 PM',  status: 'completed', price: 75  },
    { serviceTitle: 'Interior Painting',   date: 'Feb 2, 2025',  time: '8:00 AM',  status: 'pending',   price: 120 },
    { serviceTitle: 'Plumbing Repair',     date: 'Feb 10, 2025', time: '11:00 AM', status: 'pending',   price: 65  },
  ]

  for (const b of bookingsSeed) {
    const svc = serviceMap[b.serviceTitle]
    if (!svc) continue
    const provider = await Provider.findById(svc.providerId)
    await Booking.create({
      userId:        alexUser._id,
      serviceId:     svc._id,
      providerId:    svc.providerId,
      serviceName:   svc.title,
      serviceEmoji:  svc.emoji,
      providerName:  provider?.name || '',
      date:          b.date,
      time:          b.time,
      address:       '123 Oak Street, New York, NY 10001',
      contactName:   alexUser.name,
      contactPhone:  '+1 (555) 012-3456',
      price:         b.price,
      status:        b.status,
      paymentStatus: b.status === 'pending' ? 'unpaid' : 'paid',
    })
  }

  console.log('\n✅  Database seeded successfully!\n')
  console.log('  Demo credentials:')
  console.log('  ┌─────────────────────────────────────────────────┐')
  console.log('  │  Customer  alex@example.com   / password123     │')
  console.log('  │  Provider  maria@example.com  / password123     │')
  console.log('  │  Admin     admin@servicehub.com / admin1234     │')
  console.log('  └─────────────────────────────────────────────────┘\n')

  process.exit(0)
}

seed().catch(err => {
  console.error('Seed error:', err)
  process.exit(1)
})
