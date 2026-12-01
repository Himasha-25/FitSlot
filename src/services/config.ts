// Single source of truth for public JSON asset paths.
// import.meta.env.BASE_URL is set by Vite to "/fitslot/" in production
// and "/" in dev — so fetches work both locally and on GitHub Pages.
const base = import.meta.env.BASE_URL.replace(/\/$/, '')

export const API_URLS = {
  classes: `${base}/data/classes.json`,
  users: `${base}/data/users.json`,
} as const
