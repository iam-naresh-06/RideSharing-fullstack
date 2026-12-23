# RideShare — Full-Stack Ride Sharing App

A full-stack ride-sharing platform with separate **User**, **Driver**, and **Admin** experiences.

## Tech Stack

| Layer | Stack |
|---|---|
| Backend | Spring Boot **4.2.1**, Spring Framework 7.1, Spring Security 7.2, Java 17, Maven |
| Data | MongoDB (Spring Data MongoDB), Cloudinary (image uploads) |
| Auth | JWT (JJWT 0.13.0) + phone OTP flow |
| Realtime | WebSocket / STOMP over SockJS |
| Frontend | React **19**, Vite **8**, React Router 7, Tailwind CSS 3.4 |
| Maps | Leaflet + react-leaflet 5, Google Maps API |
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

- Java 17+
- Node.js 20+ and npm
- MongoDB (local or MongoDB Atlas)

### 1. Backend

Create your local secrets file (it is gitignored):

```bash
cp backend/application-local.properties.example backend/application-local.properties
```

Fill in `MONGODB_URI`, `MONGODB_DATABASE`, Cloudinary keys, and `JWT_SECRET` (at least 32 bytes).
The example also sets `APP_SEED_DATA=true` plus `ADMIN_EMAIL` / `ADMIN_PASSWORD` for local demo data — remove or set `APP_SEED_DATA=false` in production.
Alternatively, export the same keys as environment variables (`MONGODB_URI`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`).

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

## Security Notes

- Secrets are **not** committed: MongoDB URI, Cloudinary keys, admin credentials, and JWT signing secret are loaded from `backend/application-local.properties` or environment variables.
- If credentials were ever committed in earlier commits, **rotate them** (MongoDB password, Cloudinary API secret) and set a new `JWT_SECRET`.
- **Demo seeding is off by default** (`APP_SEED_DATA=false`). Set `APP_SEED_DATA=true` only for local/demo environments; configure `ADMIN_EMAIL` / `ADMIN_PASSWORD` instead of relying on defaults.
- CORS is centralized and configurable via `CORS_ALLOWED_ORIGINS` (comma-separated). Annotating controllers with `@CrossOrigin` is no longer needed.
- Uploads are validated by extension/content type (jpg, jpeg, png, webp, pdf) and generated UUID filenames; profile photos must be images up to 10 MB.
- API errors (including validation, 401/403) return consistent JSON: `{ timestamp, status, error, message, path }`.
- Local user uploads (`backend/uploads/`) and logs are gitignored.

## Upgrade Notes (v2)

- **Backend:** Spring Boot `3.4.1` → `4.2.1`, JJWT `0.11.5` → `0.13.0` (new API), Cloudinary `cloudinary-http44:1.36.0` → `cloudinary-http5:2.3.0`, deprecated `RestTemplate` → `RestClient`, JWT secret externalized to config, removed stray duplicate `com.example.ridesharing` package, fixed backend test package/profile.
- **Frontend:** Create React App (`react-scripts 5`) → **Vite 8**, React `18` → `19`, react-leaflet `4` → `5`, all dependencies bumped to current releases, route-level code splitting with `React.lazy`, API/WebSocket URLs centralized in `src/config.js` via `VITE_API_URL`.
- **Repo hygiene:** removed tracked logs/uploads/empty lockfile from git, added root `.gitignore` and env examples.
- **Hardening & UX:** centralized configurable CORS, global JSON error handler (validation / 401 / 403 / 400), DTO validation, protected profile-photo upload, upload type/size validation, seeding disabled by default, global 401 auto-logout handling, React Error Boundary, proper 404 page, shared axios client for authenticated uploads, and expanded tests (backend 13, frontend 3).
