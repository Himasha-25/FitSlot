# FitSlot — Fitness Class Booking SPA

> University coursework project | React 19 + TypeScript + Vite

## Setup

```bash
npm install
```

## Run

| Command | Description |
|---|---|
| `npm run dev` | Start dev server at http://localhost:5173/FitSlot/ |
| `npm run build` | Production build |
| `npm run preview` | Preview production build locally |
| `npm test` | Run Vitest unit tests (single run) |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run deploy` | Build and deploy to GitHub Pages |

## Features

- Browse and filter fitness classes by type, level and day
- Book and cancel classes (member account)
- Admin panel: create, edit and delete classes
- Role-based protected routes
- Simulated authentication with fake token expiry
- Fully accessible: semantic HTML, ARIA labels, keyboard navigation
- Mobile-first responsive design (375px → 1280px)
- Error boundaries and React.lazy code splitting

## Screenshots

> _Add screenshots here after deployment_

## JSON Data Structure

### `public/data/classes.json`
```json
{
  "id": "cls-001",
  "title": "Morning Flow Yoga",
  "type": "Yoga",
  "level": "Beginner",
  "instructor": "Sarah Mitchell",
  "day": "Monday",
  "startTime": "07:00",
  "durationMinutes": 60,
  "capacity": 20,
  "enrolled": 14,
  "location": "Studio A",
  "description": "...",
  "imageUrl": "https://...",
  "status": "active"
}
```

### `public/data/users.json`
```json
{
  "id": "user-001",
  "name": "Alex Johnson",
  "email": "alex@demo.com",
  "password": "demo123",
  "role": "member",
  "bookings": ["cls-003"]
}
```

**Demo credentials:**
| Email | Password | Role |
|---|---|---|
| alex@demo.com | demo123 | member |
| jamie@demo.com | demo123 | member |
| admin@demo.com | admin123 | admin |

## Testing token expiry

Set `VITE_TOKEN_TTL_SECONDS=70` in a local `.env` file, log in, and within ~70 seconds you will see the session-expiry toast and be redirected to `/login` automatically. The 60-second warning banner appears at the 10-second mark.

## Styling approach

- **Bootstrap 5 (CSS only)** — `bootstrap/dist/css/bootstrap.min.css` is imported in `main.tsx`. Bootstrap's JavaScript bundle is not loaded; the mobile navbar collapse is controlled by React state.
- **Orange theme override** — Bootstrap CSS variables (`--bs-primary`, `--bs-btn-bg`, etc.) are overridden in `global.css` to use `#C2410C` (orange-700), chosen for WCAG AA contrast on white backgrounds.
- **Breakpoints used** — Bootstrap's standard grid: 576 px (sm), 768 px (md), 992 px (lg), 1200 px (xl). The navbar collapses below `md` (768 px).
- **Custom CSS kept** — only rules Bootstrap cannot provide: skip-to-content link, `:focus-visible` orange outline, and the `.grid-cards` CSS Grid helper for the class listing.

## Deployed URL

🔗 **https://himasha-25.github.io/FitSlot/**

---

## Media credits

### Hero background video

| Field | Value |
|---|---|
| Title | [VIDEO TITLE] |
| Author | [AUTHOR] |
| Source URL | [SOURCE URL] |
| License | [LICENSE] |

The video is encoded as a silent 8-second loop at 1280 px wide, using H.264 (MP4) and VP9 (WebM) for broad browser compatibility.

### File sizes (`public/media/`)

| File | Size |
|---|---|
| `hero.mp4` | 299 KB |
| `hero.webm` | 227 KB |
| `hero-poster.jpg` | 43 KB |
| **Combined** | **569 KB** |

> Combined size is 569 KB, well under the 4 MB threshold.

---

## Reflection

<!-- 250–400 words — write after completing the project -->

## AI Tools Declaration

<!-- Declare any AI tools used during development -->
