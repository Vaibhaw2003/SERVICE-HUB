# ServiceHub — Node.js Backend API

REST API for the ServiceHub local service booking platform.  
Built with **Node.js + Express + MongoDB (Mongoose)**.

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| Express 4 | HTTP framework |
| Mongoose 8 | MongoDB ODM |
| bcryptjs | Password hashing |
| jsonwebtoken | JWT auth |
| express-validator | Input validation |
| helmet | Security headers |
| cors | Cross-origin resource sharing |
| morgan | HTTP request logging |
| express-rate-limit | API rate limiting |
| nodemon | Dev auto-restart |

---

## Project Structure

```
servicehub-backend/
├── server.js               ← Entry point
├── .env.example            ← Environment variable template
├── package.json
├── config/
│   └── db.js               ← MongoDB connection
├── middleware/
│   ├── auth.js             ← JWT protect / authorize / optionalAuth
│   ├── errorHandler.js     ← Global error + 404 handler
│   └── validate.js         ← express-validator result check
├── models/
│   ├── User.js
│   ├── Provider.js
│   ├── Category.js
│   ├── Service.js
│   ├── Review.js
│   └── Booking.js
├── controllers/
│   ├── authController.js
│   ├── categoryController.js
│   ├── serviceController.js
│   ├── reviewController.js
│   ├── bookingController.js
│   └── providerController.js
├── routes/
│   ├── auth.js
│   ├── categories.js
│   ├── services.js
│   ├── reviews.js
│   ├── bookings.js
│   └── providers.js
└── seed/
    └── seed.js             ← Database seeder
```

---

## Getting Started

### 1. Prerequisites
- Node.js >= 18
- MongoDB running locally **or** a MongoDB Atlas connection string

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment
```bash
cp .env.example .env
# Edit .env — set MONGO_URI and JWT_SECRET at minimum
```

### 4. Seed the database
```bash
npm run seed
```
This inserts all categories, providers, services, reviews, and demo bookings.

### 5. Start the server
```bash
# Development (auto-restart)
npm run dev

# Production
npm start
```

Server starts at: **http://localhost:5000**

---

## Demo Credentials (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Customer | alex@example.com | password123 |
| Provider | maria@example.com | password123 |
| Admin | admin@servicehub.com | admin1234 |

---

## API Reference

Base URL: `http://localhost:5000/api`

All protected routes require:
```
Authorization: Bearer <token>
```

---

### Auth  `/api/auth`

| Method | Path | Access | Description |
|--------|------|--------|-------------|
| POST | `/register` | Public | Register new user (customer or provider) |
| POST | `/login` | Public | Login, returns JWT |
| GET | `/me` | Private | Get current user profile |
| PUT | `/me` | Private | Update name / phone / address |
| PUT | `/change-password` | Private | Change password |

**POST /api/auth/register**
```json
{
  "firstName": "Alex",
  "lastName":  "Johnson",
  "email":     "alex@example.com",
  "password":  "password123",
  "role":      "customer"
}
```

**POST /api/auth/login**
```json
{ "email": "alex@example.com", "password": "password123" }
```

Response:
```json
{
  "success": true,
  "token": "eyJhbGciO...",
  "user": { "id": "...", "name": "Alex Johnson", "role": "customer", ... }
}
```

---

### Categories  `/api/categories`

| Method | Path | Access | Description |
|--------|------|--------|-------------|
| GET | `/` | Public | List all categories |
| GET | `/:id` | Public | Get single category |
| POST | `/` | Admin | Create category |
| PUT | `/:id` | Admin | Update category |
| DELETE | `/:id` | Admin | Delete category |

---

### Services  `/api/services`

| Method | Path | Access | Description |
|--------|------|--------|-------------|
| GET | `/` | Public | List services (supports filters) |
| GET | `/featured` | Public | Get popular services |
| GET | `/:id` | Public | Get single service |
| POST | `/` | Admin/Provider | Create service |
| PUT | `/:id` | Admin/Provider | Update service |
| DELETE | `/:id` | Admin | Soft-delete service |
| GET | `/:serviceId/reviews` | Public | Get reviews for a service |
| POST | `/:serviceId/reviews` | Private | Submit a review |

**GET /api/services — Query params**

| Param | Type | Example | Description |
|-------|------|---------|-------------|
| `category` | string | `Cleaning` | Filter by category name |
| `search` | string | `plumber` | Full-text search |
| `maxPrice` | number | `100` | Maximum price |
| `minRating` | number | `4.5` | Minimum rating |
| `popular` | boolean | `true` | Popular services only |
| `sort` | string | `-rating` | Sort field (prefix `-` for desc) |
| `page` | number | `1` | Pagination page |
| `limit` | number | `20` | Items per page |

---

### Bookings  `/api/bookings`

| Method | Path | Access | Description |
|--------|------|--------|-------------|
| GET | `/` | Private | Get my bookings |
| GET | `/provider` | Provider | Get provider's job queue |
| GET | `/:id` | Private | Get single booking |
| POST | `/` | Private | Create booking |
| PUT | `/:id/status` | Private | Update booking status |
| DELETE | `/:id` | Admin | Delete booking |

**POST /api/bookings**
```json
{
  "serviceId":    "64abc...",
  "date":         "Jan 20, 2025",
  "time":         "10:00 AM",
  "address":      "123 Oak St, New York, NY 10001",
  "contactName":  "Alex Johnson",
  "contactPhone": "+1 (555) 012-3456",
  "notes":        "Gate code: 1234"
}
```

**PUT /api/bookings/:id/status**
```json
{
  "status": "confirmed",
  "cancellationReason": ""
}
```
Valid statuses: `pending` → `confirmed` → `in_progress` → `completed` | `cancelled`

---

### Reviews  `/api/reviews`

| Method | Path | Access | Description |
|--------|------|--------|-------------|
| PUT | `/:id/helpful` | Private | Toggle helpful vote |
| DELETE | `/:id` | Private (owner/admin) | Delete review |

---

### Providers  `/api/providers`

| Method | Path | Access | Description |
|--------|------|--------|-------------|
| GET | `/` | Public | List all verified providers |
| GET | `/me/dashboard` | Provider | Earnings + job queue dashboard |
| PUT | `/me` | Provider | Update provider profile |
| GET | `/:id` | Public | Get single provider |
| GET | `/:id/services` | Public | Get provider's services |

---

### Health Check

```
GET /api/health
```
```json
{ "success": true, "message": "ServiceHub API is running", "env": "development" }
```

---

## Connecting the Frontend

Replace `src/lib/api.js` mock functions with real `fetch` calls:

```js
// src/lib/api.js
const BASE = 'http://localhost:5000/api'

const authHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${localStorage.getItem('token')}`,
})

export async function getServices(filters = {}) {
  const params = new URLSearchParams(filters)
  const res = await fetch(`${BASE}/services?${params}`)
  const data = await res.json()
  return data.data
}

export async function login({ email, password }) {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  const data = await res.json()
  if (!data.success) throw new Error(data.message)
  localStorage.setItem('token', data.token)
  return data
}

export async function createBooking(payload) {
  const res = await fetch(`${BASE}/bookings`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  })
  const data = await res.json()
  if (!data.success) throw new Error(data.message)
  return data.data
}
```

---

## Error Responses

All errors return:
```json
{
  "success": false,
  "message": "Human-readable error description"
}
```

| Code | Meaning |
|------|---------|
| 400 | Bad request / validation failed |
| 401 | Not authenticated |
| 403 | Not authorized (wrong role) |
| 404 | Resource not found |
| 429 | Rate limit exceeded |
| 500 | Internal server error |
