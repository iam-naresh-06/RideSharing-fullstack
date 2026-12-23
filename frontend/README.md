# RideShare Frontend

React 19 + Vite 8 frontend for the RideShare application.

## Development

```bash
npm install
npm run dev
```

The dev server runs at `http://localhost:3000`.

The backend base URL defaults to `http://localhost:8080`. To override it, copy `.env.example` to `.env.local` and set:

```
VITE_API_URL=http://your-backend-host:8080
```

## Scripts

- `npm run dev` / `npm start` — start Vite dev server
- `npm run build` — production build in `dist/`
- `npm run preview` — preview the production build
- `npm test` — run tests with Vitest
- `npm run test:watch` — watch mode

## Tech

- React 19, React Router 7
- Vite 8, `@vitejs/plugin-react`
- Tailwind CSS 3.4
- Leaflet / react-leaflet 5, `@react-google-maps/api`
- Axios, STOMP + SockJS
- Vitest + `@testing-library/react`
