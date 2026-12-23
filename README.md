# RideShare — Full-Stack Ride Sharing App

A full-stack ride-sharing platform with separate **User**, **Driver**, and **Admin** experiences.

## Tech Stack

| Layer | Stack |
|---|---|
| Backend | Spring Boot **4.2.1**, Spring Framework 7.1, Spring Security 7.2, Java 21, Maven |
| Data | MongoDB (Spring Data MongoDB), Cloudinary (image uploads) |
| Auth | JWT (JJWT 0.13.0) + phone OTP flow |
| Realtime | WebSocket / STOMP over SockJS |
| Frontend | React **19**, Vite **8**, React Router 7, Tailwind CSS **4.3** (`@tailwindcss/vite`) |
| Maps | Leaflet + react-leaflet 5, OSRM routing, OpenStreetMap/Nominatim geocoding |
| Charts / UI | Recharts, lucide-react, react-icons |
| Tests | JUnit 5 + Spring Boot Test (backend), Vitest + Testing Library (frontend) |

## Project Structure

```
.
├── backend/                 Spring Boot API
│   ├── src/main/java/...
│   ├── src/main/resources/application.properties
│   ├── application-local.properties.example
│   └── uploads/             local runtime uploads (gitignored)
└── frontend/                React + Vite app
    ├── index.html
    ├── vite.config.js
    └── src/
```

## Getting Started

### Prerequisites

- Java 21+
- Node.js 20+ and npm
- MongoDB (local or MongoDB Atlas)

### 1. Backend

Create your local secrets file (it is gitignored):

```bash
cp backend/application-local.properties.example backend/application-local.properties
```

Fill in `MONGODB_URI`, `MONGODB_DATABASE`, Cloudinary keys, and `JWT_SECRET` (at least 32 bytes).
The example also sets `APP_SEED_DATA=true` plus `ADMIN_EMAIL` / `ADMIN_PASSWORD` for local demo data — remove or set `APP_SEED_DATA=false` in production.

Local/demo-only flags in the example:
- `OTP_EXPOSE_CODE=true` — returns the generated OTP in the `send-otp` response so the UI can show it (there is no SMS provider wired up). **Set to `false` in production** and connect a real SMS/OTP delivery provider.
- `WALLET_DEMO_TOPUP_ENABLED=true` — enables the "Add Money" demo top-up (`POST /api/wallet/add`, capped by `WALLET_DEMO_TOPUP_MAX`, default 1000). **Disabled by default**; keep `false` in production.

Alternatively, export the same keys as environment variables (`MONGODB_URI`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`, `OTP_EXPOSE_CODE`, `WALLET_DEMO_TOPUP_ENABLED`, ...).

Run the API (defaults to `http://localhost:8080`):

```bash
cd backend
./mvnw spring-boot:run          # Windows: mvnw.cmd spring-boot:run
```

Run backend tests:

```bash
./mvnw test
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:3000`.

Optional: copy `frontend/.env.example` to `frontend/.env.local` and change `VITE_API_URL` if the backend is not on `http://localhost:8080`.

Scripts:

| Command | Description |
|---|---|
| `npm run dev` (or `npm start`) | Start Vite dev server on port 3000 |
| `npm run build` | Production build to `frontend/dist` |
| `npm run preview` | Preview the production build |
| `npm test` | Run Vitest suite |

### Continuous Integration

`.github/workflows/ci.yml` runs on pushes to `main` / `upgrade/v2` and on pull requests:
backend tests on Java 21 (`./mvnw -B test`, isolated test profile, no Mongo/Cloudinary credentials needed) and frontend tests + production build on Node 22 (`npm ci`, `npm test`, `npm run build`).

## Security Notes

- Secrets are **not** committed: MongoDB URI, Cloudinary keys, admin credentials, and JWT signing secret are loaded from `backend/application-local.properties` or environment variables.
- If credentials were ever committed in earlier commits, **rotate them** (MongoDB password, Cloudinary API secret) and set a new `JWT_SECRET`.
- **Demo seeding is off by default** (`APP_SEED_DATA=false`). Set `APP_SEED_DATA=true` only for local/demo environments; configure `ADMIN_EMAIL` / `ADMIN_PASSWORD` instead of relying on defaults. If seeding is enabled without `ADMIN_PASSWORD`, startup fails fast instead of creating a weak default admin.
- CORS is centralized and configurable via `CORS_ALLOWED_ORIGINS` (comma-separated). Annotating controllers with `@CrossOrigin` is no longer needed.
- Uploads are validated by extension/content type (jpg, jpeg, png, webp, pdf) and generated UUID filenames; profile photos must be images up to 10 MB.
- API errors (including validation, 401/403) return consistent JSON: `{ timestamp, status, error, message, path }`.
- **Role & ownership checks:** admin routes require `ADMIN`; driver self-service routes (`/api/drivers/me`, availability, logout, registration submit, location) require `DRIVER`; listing drivers by availability requires `ADMIN`. Ride-scoped operations verify the caller: `complete` and live-location updates require the ride's assigned driver; `cancel` requires the ride's user; SOS, chat history, driver-location reads and WebSocket chat/ride topics allow only the ride's user, its assigned driver, or an admin. `GET /api/users/{id}` and `DELETE /api/saved-places/{id}` are limited to the owner (or admin). Ownership is compared by user/driver ID so phone-only (OTP) accounts work too.
- **OTP hardening:** random 6-digit codes via `SecureRandom`, 5-minute TTL, 5 attempts then invalidation, 30-second resend cooldown per phone, constant-time comparison, single use. In-memory store — use Redis (or similar) + an SMS provider for production; `OTP_EXPOSE_CODE` is for local/demo only.
- **Wallet:** balance/top-up are scoped to the authenticated principal. The demo top-up endpoint is **disabled by default** (`WALLET_DEMO_TOPUP_ENABLED=false`) and capped; replace it with a verified payment webhook or admin credit in production. Ride settlement and wallets use the same account key (email when present, otherwise phone).
- **WebSocket / STOMP:** the STOMP `CONNECT` frame must include `Authorization: Bearer <jwt>`; `SEND`/`SUBSCRIBE` destinations are authorized per ride, chat sender email is bound to the authenticated principal, and allowed origins follow `CORS_ALLOWED_ORIGINS` (no more `*`).
- **Ride lifecycle:** the 4-digit ride-start OTP is generated with `SecureRandom`, compared in constant time, and omitted from driver-facing ride responses (available rides, driver listings, assign/accept/decline/start/complete). Only the rider's responses (create/list/cancel) and the admin listing include it. Cancelling requires ownership (`403` otherwise) and works for email and phone-only accounts; `paymentMethod` must be `CASH`, `WALLET` or `UPI`.
- **Accounts, ratings & saved places:** phone OTP sign-in rejects disabled users and drivers (`403`), matching password login. Profile/registration updates validate unique email and phone before writing (conflicts `409`, missing records `404`). Rating endpoints validate ownership, completion state, rating range and duplicates (`403`/`404`/`409`/`400`), and rating-status checks are scoped to the caller's role on the ride. Saved places always receive a server-generated id and owner, so a client-supplied id cannot overwrite another user's place. Pricing updates reject negative values/commission outside 0–100 and normalize vehicle type; missing pricing returns `404`.
- Local user uploads (`backend/uploads/`) and logs are gitignored.

## Upgrade Notes (v2)

- **Backend:** Spring Boot `3.4.1` → `4.2.1`, JJWT `0.11.5` → `0.13.0` (new API), Cloudinary `cloudinary-http44:1.36.0` → `cloudinary-http5:2.3.0`, deprecated `RestTemplate` → `RestClient`, JWT secret externalized to config, removed stray duplicate `com.example.ridesharing` package, fixed backend test package/profile.
- **Frontend:** Create React App (`react-scripts 5`) → **Vite 8**, React `18` → `19`, react-leaflet `4` → `5`, all dependencies bumped to current releases, route-level code splitting with `React.lazy`, API/WebSocket URLs centralized in `src/config.js` via `VITE_API_URL`.
- **Repo hygiene:** removed tracked logs/uploads/empty lockfile from git, added root `.gitignore` and env examples.
- **Hardening & UX (part 1):** centralized configurable CORS, global JSON error handler (validation / 401 / 403 / 400), DTO validation, protected profile-photo upload, upload type/size validation, seeding disabled by default, global 401 auto-logout handling, React Error Boundary, proper 404 page, shared axios client for authenticated uploads.
- **Authorization & OTP/wallet hardening (part 2):** role rules + ride-ownership checks across rides, driver location, chat (REST + STOMP), SOS, saved places and user lookup; random 6-digit OTP with TTL/attempt limit/resend cooldown; demo-only wallet top-up disabled by default and capped; STOMP JWT authentication + origin restriction; phone-account lookups fixed for ratings/settlement/rides; frontend 6-digit OTP flow with dev-mode OTP hint, STOMP auth header and clearer wallet errors.
- **Observability, tests & CI (part 3):** replaced leftover `System.out`/`System.err`/`printStackTrace` with SLF4J logging (geocoding errors now return JSON, geocode logs no longer print full URLs), removed unused hard-coded password utility classes, migrated to Spring Boot 4 canonical `spring.mongodb.*` property names, added `SecurityRulesIntegrationTest` (MockMvc: 401/403/validation/feature-flag JSON responses), isolated the test profile from local secrets/flags, and added a GitHub Actions CI workflow. Tests: backend **42**, frontend **3**.
- **Tailwind 4, dead-code cleanup & landing polish (part 4):** migrated Tailwind CSS `3.4` → **4.3** via `@tailwindcss/vite` (removed `tailwind.config.js`, `postcss.config.js`, `autoprefixer`, `postcss`; class-based dark mode preserved with `@custom-variant dark`; default border color preserved in `@layer base`; renamed app shadow CSS variables to `--app-shadow-*` to avoid colliding with Tailwind theme variables). Deleted 24 unused frontend files (dead pages/components/hooks/API modules, unused utils and orphaned CSS) and unused API helpers, removed unused `@react-google-maps/api` / `@react-oauth/google` deps, deleted unused backend `RideDto`. Landing page polished for mobile: wrapping nav, stacked full-width CTAs, single-column feature grid, fixed `©` footer, focus-visible rings and `prefers-reduced-motion` support.
- **Java 21 (part 5):** backend build and CI now target **Java 21** (`<java.version>21</java.version>`, `actions/setup-java` JDK 21 Temurin). Verified locally on Temurin `21.0.13.1+2`: backend **42** tests pass.
- **Auth/session hardening & frontend tests (part 6):** memoized `AuthContext` value/callbacks, removed the `setTimeout` profile-refresh hack in `login`, and hardened `useSessionWatcher` against malformed/expired/missing-exp tokens with a stable effect dependency list. Made the axios interceptors HTTP-client-safe (missing URL/token, no duplicate logout events without a stored token) and improved `ToastContext` with stable callbacks, collision-free IDs, an ARIA live region and an accessible dismiss button. Added Vitest coverage for axios auth/401 handling, `AuthContext`, `RequireRole`, `useSessionWatcher` expiry/timers, `ThemeContext`, `ToastContext`, fare/currency utils and protected-route redirects. Tests: frontend **45** (10 files), backend **42**.
- **Ride lifecycle hardening & backend tests (part 7):** ride-start OTP now uses `SecureRandom` and constant-time comparison, and is no longer exposed on driver-facing ride responses. Ride records store the account key (email, else phone) so phone-only accounts work for ride listings, cancellation and admin detail lookups (which merge email + phone rides without duplicates); ride ownership on cancel returns `403`; `paymentMethod` is validated (`CASH`/`WALLET`/`UPI`) and normalized; missing rides/drivers return `404`; null-safe driver ID comparisons. Added tests for ride entity account keys, `RideServiceImpl` lifecycle/settlement/OTP privacy, `AdminServiceImpl` phone-account details and `RideController` validation/start OTP. Tests: backend **74**, frontend **45**.
- **Account, rating & saved-place hardening + backend tests (part 8):** OTP login now rejects disabled users/drivers and disabled linked driver accounts (`403`), closing a bypass of the password-login enabled check. Driver registration/profile/registration and user profile updates validate unique email/phone across linked accounts before mutating (conflicts `409`, unknown records `404`). Rating submission validates ownership, completed state, rating range, missing driver/rider and duplicates (`404`/`409`/`403`/`400`), updates aggregates null-safely, and rating-status checks only report flags for the caller's role on that ride. Saved places clear any client-supplied id and force the authenticated owner (prevents overwriting another user's place); unknown users return `404`. Pricing settings validate non-negative fares and `0–100` commission, normalize vehicle type and return `404` when unconfigured. Admin detail endpoints return `404` for missing users/drivers and sort rides null-safely. Added tests for `AuthController` OTP login, `DriverServiceImpl`, `UserServiceImpl`, `RatingServiceImpl`, `PricingServiceImpl`, `SavedPlaceServiceImpl` ownership/id handling and `AdminServiceImpl` details. Tests: backend **141**, frontend **45**.
