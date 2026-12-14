# Aarnav Structura: Website

Production website for **Aarnav Structura**, a civil construction and structural design firm in Shivamogga, Karnataka.

**Live:** [aarnavstructura.in](https://aarnavstructura.in)

**Stack:** React 18 · Vite · Framer Motion · React Router · Axios · Vercel (frontend) · Node/Express API on Render

A real business uses this site. Clients find the firm here, browse completed projects, and send enquiries. All content (projects, services, team, testimonials, gallery, page copy) is managed from a separate admin dashboard. Nothing is hard-coded except the fallbacks.

## Highlights

- **CMS-driven content.** `SiteContent` loads page copy, projects, services, team and gallery from the API, merges them over defaults in `content/defaults.js`, and caches the result in `localStorage`. Returning visitors see the last known content immediately. First-time visitors get a short splash (2.5 s at most) and then the defaults if the backend is still waking up.
- **Project assistant.** A chat widget (`AiAssistant`) talks to `/api/ai/consult`. It answers service questions and gives a rough first cost estimate. A visitor can then hand off to a human engineer (name, phone and location go to `/api/ai/handoff`) or jump to WhatsApp.
- **Same-origin API.** `vercel.json` forwards `/api/*`, `/uploads/*` and `/sitemap.xml` to the Render backend. The browser only ever talks to `aarnavstructura.in`, so there's no CORS setup, and privacy blockers like Brave Shields don't block the API calls.
- **Hardened hosting.** Vercel sends HSTS, CSP, X-Frame-Options, Referrer-Policy and Permissions-Policy headers, plus long-lived immutable caching for hashed assets. `www` redirects to the apex domain.
- **Resilient on old phones.** `public/boot.js` is plain ES5 that runs before React. If the app hasn't mounted after a few seconds, it shows the actual error on screen instead of a white page, so a customer can send a screenshot. React errors are caught by an `ErrorBoundary`.
- **CI.** A GitHub Actions workflow runs gitleaks on every push, plus `npm audit` and a production build. It also runs once a week.

## Pages

`/` · `/about` · `/what-we-do` · `/projects` · `/projects/:id` · `/gallery` · `/team` · `/contact` · 404

## Running locally

```bash
git clone https://github.com/sanjayt2706/frontend-AarnavStructura.git
cd frontend-AarnavStructura
npm install
npm run dev
```

On `localhost` the app calls `http://localhost:5000`, or `VITE_API_URL` if you set it. Without a backend running, the site renders with its default content.

```bash
npm run build && npm run preview
```

## Structure

```
public/
  boot.js            startup watchdog (ES5)
  images/, videos/   project photography shipped with the site
src/
  pages/pages.jsx    route components
  components/        Header, Hero, sections, gallery, ContactForm, AiAssistant, SearchOverlay
  content/           SiteContent provider + defaults
  services/api.js    axios client, asset URL resolver
  styles/
vercel.json          rewrites, security headers, caching
```

## Related

- Admin dashboard: React + Recharts, a private repo
- Backend API: Express, Mongo/GridFS uploads, AI endpoints, a private repo

---

Built and maintained by Sanjay.
