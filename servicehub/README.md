# ServiceHub — Local Service Booking Platform

A full-featured local service booking platform built with **Vite + React + Tailwind CSS v3**.

## Tech Stack

| Tool | Purpose |
|------|---------|
| Vite 5 | Build tool & dev server |
| React 18 | UI framework (JSX, no TypeScript) |
| React Router v6 | Client-side routing |
| Tailwind CSS v3 | Utility-first styling |
| Framer Motion | Page & component animations |
| Recharts | Provider earnings charts |
| Lucide React | Icon library |
| clsx | Class name utility |

## Project Structure

```
src/
├── components/       # Reusable UI components
│   ├── Navbar.jsx
│   ├── Footer.jsx
│   ├── ServiceCard.jsx
│   ├── ReviewCard.jsx
│   ├── StarRating.jsx
│   ├── SkeletonLoader.jsx
│   ├── Toast.jsx
│   ├── Modal.jsx
│   ├── Drawer.jsx
│   ├── EmptyState.jsx
│   └── Stepper.jsx
├── context/          # React context providers
│   ├── ThemeContext.jsx
│   ├── AppContext.jsx
│   └── ToastContext.jsx
├── hooks/            # Custom hooks
│   ├── useDebounce.js
│   ├── useMediaQuery.js
│   └── useScrollLock.js
├── layouts/          # Page layout wrappers
│   ├── MainLayout.jsx
│   └── DashboardLayout.jsx
├── lib/              # Data, utilities, API
│   ├── data.js
│   ├── utils.js
│   └── api.js
├── pages/            # Route-level page components
│   ├── HomePage.jsx
│   ├── ServicesPage.jsx
│   ├── ServiceDetailPage.jsx
│   ├── BookingPage.jsx
│   ├── DashboardPage.jsx
│   ├── ProviderDashboardPage.jsx
│   ├── LoginPage.jsx
│   ├── RegisterPage.jsx
│   └── NotFoundPage.jsx
├── App.jsx           # Router & provider tree
├── main.jsx          # React root
└── index.css         # Tailwind + global styles
```

## Routes

| Path | Page |
|------|------|
| `/` | Home — hero, categories, featured, testimonials |
| `/services` | Browse & filter all services |
| `/services/:id` | Service detail with booking CTA |
| `/booking/:id` | 3-step booking flow |
| `/dashboard` | User dashboard & booking history |
| `/dashboard/provider` | Provider earnings & job queue |
| `/auth/login` | Login page |
| `/auth/register` | Registration page |
| `*` | 404 Not Found |

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Start the dev server

```bash
npm run dev
```

App will be available at **http://localhost:5173**

### 3. Build for production

```bash
npm run build
npm run preview   # preview the production build
```

## Features

- **Dark mode** — system preference detection + manual toggle, persisted to localStorage
- **Responsive** — mobile-first, tested at 375px, 768px, 1280px
- **Animated** — Framer Motion page transitions, hover states, staggered grid reveals
- **Search & filters** — debounced search, category pills, price range slider, rating filter
- **Booking flow** — 3-step stepper with form validation and success confirmation
- **Provider dashboard** — Recharts bar chart, earnings stats, job queue
- **Toast notifications** — success / error / info / warning with auto-dismiss
- **Skeleton loaders** — card and text skeletons during data fetch
- **Glassmorphism navbar** — sticky, blurred backdrop, mobile hamburger menu
- **Custom design system** — DM Sans + Syne fonts, teal primary palette, CSS variables for theming

## Design System

### Colors
- **Primary:** `#1D9E75` (teal-green)
- **Dark mode:** auto-adapts via `.dark` class on `<html>`

### Typography
- **Body:** DM Sans (Google Fonts)
- **Headings:** Syne 800 (`.section-title`, `.font-display`)

### CSS Utilities (custom)
- `.glass` — glassmorphism card (backdrop blur)
- `.gradient-text` — teal gradient text
- `.card-base` — base card with border + radius
- `.card-hover` — lift-on-hover animation
- `.btn-primary` — filled green CTA button
- `.btn-outline` — ghost button
- `.input-base` — styled form input with focus ring
- `.skeleton` — animated loading shimmer
- `.mesh-bg` — radial gradient background
- `.section-title` — Syne 800 display heading

## Mock Data

All data lives in `src/lib/data.js`. The `src/lib/api.js` module wraps it with simulated async delays to mimic real API calls. To connect a real backend, replace the functions in `api.js` with `fetch` calls to your endpoints.

## Notes

- No TypeScript — plain JSX with JSDoc comments for type documentation
- No ShadCN — all components are custom-built with Tailwind v3
- The `SERVER/` directory is preserved from the original project (not modified)
