# Rental Drive project audit

Audit date: 13 December 2026

## Detected stack

- Frontend: React 18.3.1 with Vite 5.4.14, JavaScript ES modules, and React Router 6.28.1.
- Styling: project CSS plus Tailwind CSS 3.4.17/PostCSS 8.4.49/Autoprefixer 10.4.20. The design is implemented primarily in CSS files.
- UI/data libraries: Lucide React 0.468.0, Recharts 2.15.0, Axios 1.7.9.
- Package manager: npm, with `package-lock.json`.
- Runtime inspected locally: Node 24.16.0 and npm 11.13.0. Vite 5 supports Node 18+; using a current supported Node release is recommended for hosted builds.
- Build: `npm run build`; local preview: `npm run preview`; tests: `npm test` (Node's built-in test runner).
- App output: `dist/`, suitable for static hosting.

## Main structure

```text
public/                 Vehicle image assets
src/
  components/           Shared UI, reveal effects, error boundary
  config/               Runtime/build-time browser-safe configuration
  context/              Browser-local demonstration state
  data/                 Sample vehicle and landing-page content
  pages/                Landing, catalogue, auth, portals, policy pages
  services/             Axios API client and auth/session helpers
  App.jsx                Client route table and admin workspace
  main.jsx               React entry point and global styles
tests/                   Node unit tests
```

## Routing and page inventory

React Router provides:

- `/`, `/login`, `/customer/login`, `/customer/register`, `/admin/login`, `/driver/login`
- `/cars`, `/cars/:vehicleId`, `/policies/:policyId`
- Customer portal and demo booking paths under `/customer/*`
- Driver demo portal paths under `/driver/*`
- Admin dashboard and data modules under `/admin/*`; legacy admin paths such as `/dashboard`, `/vehicles`, and `/bookings` remain supported.
- Unknown paths now render a branded 404 page with home and back actions.

Vercel is configured to serve the Vite SPA entry for deep links. This makes direct refresh reach React Router; it does not bypass the route guards.

## API, auth, and data boundaries

- `src/services/api.js` contains the Axios client, base URL, timeout, bearer header handling, endpoint/resource definitions, and shared API error text.
- `VITE_API_BASE_URL` is public browser configuration and must point at a deployed HTTPS API in production. CORS and authorization must be enforced by Django.
- Admin login and customer Google token verification call backend endpoints. Google client ID is public; OAuth client secrets and Django secrets must stay on the backend.
- Admin and authenticated customer sessions use `sessionStorage`; this reduces persistence after the tab closes but is still accessible to same-origin JavaScript. Preventing XSS and validating every request server-side remain essential.
- No database or database driver exists in this frontend. MySQL access belongs behind the Django API.
- The local customer and driver portals and booking flow are demonstrations. The connected API has no confirmed create-booking, payment, or driver dispatch operation. These routes are gated by seed mode rather than represented as live writes when seed mode is off.
- In API mode the vehicle catalogue/detail read the existing vehicle endpoint and only show backend-provided fields. The current API model does not expose rental rates, fuel/transmission details, or online booking support in the frontend resource definition.

## Vercel and dependency review

- Vite is detected by Vercel. Framework preset: Vite; install command: `npm install` (or the platform's lockfile-based equivalent); build command: `npm run build`; output directory: `dist`.
- `vercel.json` adds the SPA rewrite needed for nested browser routes.
- No SSR, Vercel Function, database, image optimizer, or backend runtime is required by this frontend.
- Versions are pinned in the lockfile. `npm ls --depth=0` completed without missing or invalid direct dependencies. No upgrades were made during this audit.
- `npm audit --omit=dev` could not reach npm's advisory endpoint in the current environment, so current vulnerability status is unverified. Re-run it from a networked development environment before production.
- The project currently uses a Rollup WASM alias in package.json/lockfile. It resolves in the local dependency tree. Do not remove it without confirming why it was introduced and building on the target OS.
- Vite's default production build does not emit source maps unless configured; no secret is placed in `VITE_*` variables because those values are compiled into public browser code.

## Items fixed in this deployment-readiness pass

- Added environment-controlled seed/demo mode with strict `VITE_ENABLE_SEED_DATA=true` parsing.
- Gated local mock customer/driver and booking flows when seed mode is off; routed the customer login to the backend Google-auth page in that mode.
- Added API-backed read-only vehicle catalogue/details for backend mode, using only current vehicle API fields.
- Replaced catch-all redirect with a branded responsive 404 page.
- Added a React render error boundary so a render exception displays a recovery view instead of a blank screen.
- Added `.env.*` ignore rules while retaining `.env.example`.
- Added Vercel SPA rewrites, deployment instructions, and a unit test for seed-mode parsing.

## Known limits

- The backend was not inspected or run as part of this Vercel-readiness task. API schema and permissions remain dependent on the separately maintained Django project.
- No browser automation service is available in this workspace. Direct-route HTTP checks and build checks are performed locally; actual visual QA on physical desktop/tablet/mobile browsers remains to be completed after deployment or with a browser test tool.
- The app's existing marketing content uses clearly labeled illustrative reviews, vehicle examples, and pricing. These are presentation copy, not backend records.
