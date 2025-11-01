# EventOnZ

Modern event discovery and management app with a React + Vite frontend and an Express + MongoDB backend. Includes email-based OTP login, Google OAuth, JWT auth with refresh flow, event hosting/attending, and Cloudinary-based media uploads.

## Features

- **Auth**: Email OTP flow, password login, Google OAuth (web flow using postmessage).
- **Security**: HTTP-only cookies for tokens, JWT access/refresh tokens.
- **Events**: Create, list, view details, join/leave, hosted and attended lists.
- **Uploads**: Image upload to Cloudinary.
- **Notifications**: Email via Nodemailer (Gmail). Twilio dependency present for SMS expansion.
- **DX**: TypeScript, ESLint, Vite dev server, Nodemon for server.

## Tech Stack

- **Client**: React 19, TypeScript, Vite 7, React Router 7, Redux Toolkit, TailwindCSS 4, Framer Motion, Lucide Icons, Axios
- **Server**: Node.js, Express 5, Mongoose 8, JWT, Multer, Cloudinary SDK, Nodemailer, Google APIs, CORS, Cookie-Parser, Dotenv
- **Database**: MongoDB

## Monorepo Structure

```
EventOnZ/
├── client/                 # React + Vite app (TypeScript)
│   ├── src/
│   │   ├── api/axiosInstance.ts
│   │   ├── features/auth/authApi.ts
│   │   └── ...components, pages, store
│   ├── package.json
│   └── .env
├── server/                 # Express API server
│   ├── src/
│   │   ├── app.js
│   │   ├── index.js
│   │   ├── DB/index.js
│   │   ├── routes/
│   │   │   ├── user.router.js
│   │   │   └── eventRoutes.js
│   │   ├── controllers/
│   │   │   ├── user.controller.js
│   │   │   └── Events.controller.js
│   │   ├── middlewares/
│   │   └── utils/
│   ├── package.json
│   └── .env (gitignored)
└── Readme.md               # This file
```

## Prerequisites

- Node.js 18+ and npm
- MongoDB database (Atlas or local)
- Cloudinary account (for media uploads)
- Google OAuth credentials (Client ID/Secret)
- Gmail account with App Password for Nodemailer (or another SMTP)

## Environment Variables

Create the following files with your values.

- Client: `client/.env`

```
VITE_BACKEND_URL="http://localhost:8000"
VITE_GOOGLE_CLIENT_ID=<your_google_oauth_client_id>
```

- Server: `server/.env` (not committed)

```
# Server
PORT=8000
CORS_ORIGIN=http://localhost:5173

# Database
MONGODB_URI=mongodb://localhost:27017

# JWT
ACCESS_TOKEN_SECRET=<strong_random_string>
REFRESH_TOKEN_SECRET=<strong_random_string>

# Email (Gmail SMTP)
EMAIL_USER=<your_gmail_address>
APP_PASS=<your_gmail_app_password>
EMAIL=<from_address_optional>
FRONTEND_URL=http://localhost:5173

# Google OAuth (server)
GOOGLE_CLIENT_ID=<same_as_client_id>
GOOGLE_CLIENT_SECRET=<your_google_client_secret>

# Cloudinary
CLOUDINARY_CLOUD_NAME=<cloud_name>
CLOUDINARY_API_KEY=<api_key>
CLOUDINARY_API_SECRET_KEY=<api_secret>
```

Notes:

- Client reads `VITE_*` vars via `import.meta.env`.
- Server loads vars with `dotenv` and expects `.env` in `server/`.

## Installation

From the repo root, install dependencies for both apps.

```
# Client
npm install --prefix client

# Server
npm install --prefix server
```

## Running Locally

Open two terminals.

```
# Terminal 1 - Server (http://localhost:8000)
npm run dev --prefix server

# Terminal 2 - Client (http://localhost:5173)
npm run dev --prefix client
```

Make sure `CORS_ORIGIN` in `server/.env` matches the client URL and that cookies are allowed in the browser for cross-site requests.

## Build

Client production build:

```
npm run build --prefix client
npm run preview --prefix client  # optional local preview
```

## API Overview

Base URL: `http://<server>/api/v1`

- **Users** (`/users`)
  - `POST /send-otp` — Send email OTP
  - `POST /verify-otp` — Verify OTP and start registration session
  - `POST /register` — Register user (multipart/form-data with `avatar`)
  - `POST /login` — Login with email/password
  - `GET /google-auth?code=<code>` — Google OAuth web flow
  - `POST /forgot-password` — Send password reset link
  - `POST /verify-token/:token` — Verify reset token validity
  - `POST /reset-password` — Reset password with token
  - `POST /refresh-token` — Refresh access token
  - `POST /logout` — Logout (auth required)
  - `GET /check` — Check auth (auth required)
  - `GET /currentUser` — Current user profile (auth required)
  - `PATCH /changePassword` — Change password (auth required)
  - `PATCH /updateAccountDetails` — Update profile fields (auth required)
  - `PATCH /updateAvatar` — Update avatar (multipart, auth required)

- **Events** (`/events`)
  - `GET /` — List all events
  - `POST /` — Create event (auth required)
  - `GET /hosted` — Events hosted by current user (auth)
  - `GET /attended` — Events the user joined (auth)
  - `GET /:id` — Get event by id
  - `POST /:id/join` — Join event (auth)
  - `DELETE /:id/leave` — Leave event (auth)

Auth notes:

- Access token flows via HTTP-only cookie and/or `Authorization: Bearer <token>` header depending on client behavior.
- Refresh token endpoint issues new access token; client interceptor retries 401 requests automatically.

## Client Notes

- Axios is preconfigured at `src/api/axiosInstance.ts` and in `features/auth/authApi.ts` with `baseURL = VITE_BACKEND_URL + '/api/v1'` and `withCredentials: true`.
- React Router 7 and Redux Toolkit are used for routing and state.
- TailwindCSS 4 is set up via `@tailwindcss/vite`.

## Server Notes

- Express app mounts routers at `/api/v1/users` and `/api/v1/events`.
- MongoDB connection uses `MONGODB_URI` and DB name `EventOnZ`.
- Cloudinary helper in `src/utils/cloudinary.js` handles upload/delete.
- Google OAuth config in `src/utils/googleConfig.js` (redirect type `postmessage`).

## Troubleshooting

- **CORS/Cookies**: Ensure `CORS_ORIGIN` exactly matches the client origin (protocol, host, port). Client axios must set `withCredentials: true` (already configured).
- **JWT secrets**: Missing or weak `ACCESS_TOKEN_SECRET`/`REFRESH_TOKEN_SECRET` will break auth or be insecure.
- **MongoDB**: Verify `MONGODB_URI` correctness and network access (for Atlas, IP allowlist).
- **Gmail SMTP**: Use an App Password for `EMAIL_USER` accounts with 2FA; regular passwords are not supported.
- **Cloudinary**: Double-check cloud name, API key/secret; uploads happen server-side.

## Scripts

- Client: `dev`, `build`, `lint`, `preview`
- Server: `dev` (Nodemon + dotenv)

---

If you need a Docker setup, CI, or deployment instructions (Netlify/Vercel/Render), open an issue or extend this README.

