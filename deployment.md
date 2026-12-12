# Deploy Rental Drive to Vercel

This guide deploys the existing React/Vite app as a static single-page application. The frontend project is `D:\car_rental`; the Django backend is separate and is not deployed by this guide.

## 1. Project overview

Rental Drive is a React 18 and Vite 5 frontend with React Router, Axios API access, sample-data mode, and a Vercel SPA rewrite. Production assets are generated into `dist/`. The browser never connects directly to MySQL.

For the detailed findings, see [project-audit.md](./project-audit.md).

## 2. Technology and versions

- React / React DOM 18.3.1
- Vite 5.4.14 and `@vitejs/plugin-react` 4.3.4
- React Router 6.28.1
- Axios 1.7.9
- Recharts 2.15.0; Lucide React 0.468.0
- Tailwind CSS 3.4.17, PostCSS 8.4.49, Autoprefixer 10.4.20
- npm lockfile: `package-lock.json`

Use Node 20 LTS or another currently supported Node release. The app was inspected with Node 24.16.0 and npm 11.13.0.

## 3. Folder layout

```text
public/vehicles/        Static vehicle imagery
src/components/         Shared components and error boundary
src/config/             Environment-derived browser configuration
src/context/             Local demonstration state
src/data/                Clearly labeled illustrative content
src/pages/               Landing, catalogue, authentication, portal pages
src/services/             Axios API and authentication helpers
tests/                   Node unit tests
deployment.md             This guide
project-audit.md          Audit findings
vercel.json               Deep-link rewrite for React Router
```

## 4. Install and run locally

Open PowerShell in `D:\car_rental`:

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Vite prints a local URL, usually `http://localhost:5173`. Stop the server with Ctrl+C.

Run checks and a production build:

```powershell
npm test
npm run build
npm run preview
```

The preview command serves `dist/` locally. Use the URL Vite prints to check the production output.

## 5. Environment variables

Create `.env.local` for local use. `.env*` files are ignored by Git except `.env.example`.

| Variable | Use | Public in browser? |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Django REST API base URL, including `/api/` | Yes |
| `VITE_GOOGLE_CLIENT_ID` | Google Identity Services web client ID | Yes |
| `VITE_ENABLE_SEED_DATA` | Exact `true` enables local demonstration records and flows; `false` selects supported API reads | Yes |

Vite replaces `VITE_*` values at build time. Changing a value in Vercel requires a new deployment. Never put passwords, OAuth client secrets, signing keys, database credentials, or private tokens in a `VITE_*` variable.

### Seed/demo mode

For the complete local portfolio demonstration, set:

```dotenv
VITE_ENABLE_SEED_DATA=true
```

Local portal changes are stored in the current browser's storage. They are not sent to Django and do not create a real reservation or payment.

For backend mode, set:

```dotenv
VITE_ENABLE_SEED_DATA=false
VITE_API_BASE_URL=https://api.example.com/api/
```

Backend mode disables local demo customer/driver and booking flows. Vehicle catalogue/detail pages read the existing vehicle endpoint. Admin dashboard/modules use the existing API. Customer login uses Google token verification through the backend. The API does not currently advertise customer registration, online booking creation, payment processing, or driver dispatch, so those operations remain unavailable.

## 6. Backend setup

Deploy the Django API independently. Configure Django's production database, HTTPS, allowed hosts, CORS origins, Google OAuth audience, and token signing material on the backend host. Permit the deployed frontend origin in Django CORS settings. Verify that API permissions are enforced server-side; React route guards are only a user-interface layer.

Set the exact HTTPS API base URL and Google web client ID in Vercel's environment variables. Add the Vercel production domain (and preview domains if needed) to Google OAuth's authorized JavaScript origins. Do not put backend credentials in this repository.

## 7. GitHub repository setup

From PowerShell in `D:\car_rental`, first review the files and confirm `.env.local` is ignored:

```powershell
git status --short
git check-ignore .env.local
```

Create an empty GitHub repository in your account. Then add it as the remote and push the current branch (replace the URL with your repository):

```powershell
git remote add origin https://github.com/YOUR-ACCOUNT/YOUR-REPOSITORY.git
git branch -M main
git add .
git commit -m "Prepare Rental Drive for Vercel"
git push -u origin main
```

If `origin` already exists, use `git remote set-url origin ...` instead of adding a second remote. Never commit `.env.local` or any file containing credentials. Review `git status` before committing.

## 8. Create and configure the Vercel project

1. Sign in to Vercel and choose **Add New → Project**.
2. Import the GitHub repository and authorize access when prompted.
3. Set the project root to the repository root (`D:\car_rental` is the local path, not a value to enter in Vercel).
4. Confirm framework preset **Vite**.
5. Use install command `npm install` (Vercel should detect npm from `package-lock.json`), build command `npm run build`, and output directory `dist`.
6. Add `VITE_API_BASE_URL`, `VITE_GOOGLE_CLIENT_ID`, and `VITE_ENABLE_SEED_DATA` for the required environments. Choose `true` for a sample portfolio deployment, or `false` plus a reachable backend URL for API mode.
7. Click **Deploy**. Vercel installs from the lockfile, builds the app, and hosts the static output.

`vercel.json` rewrites browser paths to `index.html`, so routes such as `/admin/login` and `/cars` can be opened or refreshed directly.

## 9. Verify a deployment

- Open the home page and load the vehicle section and imagery.
- Open `/cars` directly, refresh, then open a vehicle details path and refresh.
- Open `/admin/login` directly. With valid backend environment configuration, verify the real authentication flow; without it, the page should show the API error.
- In seed mode, verify the demo login and portal label clearly states its local/demo nature.
- Open an intentionally unknown URL and verify the custom 404 page, home action, and browser back action.
- Check the browser console and network panel. Look for failed image/API requests and CORS errors.
- Check a narrow mobile viewport for horizontal overflow and navigation overlap. Browser visual QA is still required after publishing.

## 10. Custom domain

In the Vercel project, open **Settings → Domains**, add the domain, then apply the DNS records Vercel shows at your registrar. Wait for DNS/SSL verification. Update Django CORS and Google OAuth authorized origins to include the final domain.

## 11. Automatic deployments and future updates

When GitHub is connected, pushes to the configured production branch (commonly `main`) create production deployments. Other branches and pull requests receive preview deployments.

Normal update workflow:

```powershell
git status --short
npm test
npm run build
git add src public package.json package-lock.json deployment.md project-audit.md vercel.json
git commit -m "Describe the update"
git push origin main
```

Review the Vercel build log and visit the deployment URL after the push. Do not use `git add .` blindly if local secrets or unrelated files are present.

## 12. Configure a future backend

1. Deploy Django separately and confirm its production API routes and serializers.
2. Add only fields and operations the backend actually supports to `src/services/api.js`.
3. Set Vercel `VITE_API_BASE_URL` to the HTTPS `/api/` URL and set seed mode to `false`.
4. Configure Django CORS, allowed hosts, authentication, role permissions, and Google token audience for the production frontend origin.
5. Test empty responses, errors, pagination, expired sessions, and direct route access against a staging backend before production.

No database schema change is required for this frontend deployment.

## 13. Troubleshooting

- **Deep URL returns a 404 from the host:** verify the repository includes `vercel.json` and redeploy.
- **Build says an import is missing:** run `npm ci` locally and check filename capitalization; Vercel's filesystem is case-sensitive.
- **API reports Network Error:** check the HTTPS URL, backend uptime, browser Network panel, and Django CORS origin.
- **OAuth button is unavailable:** configure the matching public Google web client ID in Vercel and backend OAuth audience; redeploy.
- **Sample data appears unexpectedly:** set `VITE_ENABLE_SEED_DATA=false` in Vercel and redeploy. Local browser records in seed mode do not sync to production backend.
- **Vercel preview works but production doesn't:** compare environment variables across Preview and Production scopes, then redeploy Production.
- **Blank/old version after deploy:** inspect build logs, deployment alias, and browser cache; confirm latest commit is on production branch.

## 14. Rollback

In Vercel, open **Deployments**, select a previously successful deployment, and use **Promote to Production** or the rollback action shown for that deployment. Fix the branch and push a follow-up commit afterward so Git matches the deployed version.

## 15. Maintenance checklist

- Run `npm ci`, `npm test`, and `npm run build` before release.
- Re-run `npm audit` from a networked environment; the audit endpoint could not be reached during this review.
- Keep Node and npm supported and review Vite/React updates deliberately.
- Keep all secrets on the backend; rotate them there if exposed.
- Verify CORS, API role permissions, OAuth origins, and HTTPS after domain changes.
- Review Vercel build logs and test preview deployments before promoting changes.
- Keep local demo data clearly distinguished from actual bookings/payments.
