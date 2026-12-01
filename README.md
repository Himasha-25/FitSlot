# FitSlot — Fitness Class Booking SPA

> University coursework project | React 19 + TypeScript + Vite

## Setup

```bash
npm install
```

## Run

| Command | Description |
|---|---|
| `npm run dev` | Start dev server at http://localhost:5173/fitslot/ |
| `npm run build` | Production build |
| `npm run preview` | Preview production build locally |
| `npm test` | Run Vitest unit tests |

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

## Deployed URL

> _Add GitHub Pages URL here_

---

## Reflection

<!-- 250–400 words — write after completing the project -->

## AI Tools Declaration

<!-- Declare any AI tools used during development -->
