# Deployment Guide — MongoDB Atlas + Railway + Vercel

This guide walks through deploying **EventPulse (Event Ticket Booking System)** to production:
- **Database:** MongoDB Atlas
- **Backend API:** Railway (`backend/`)
- **Frontend SPA:** Vercel (`frontend/`)

---

## Configuration Files Included
- [`backend/railway.json`](backend/railway.json) — Nixpacks build (`npm install && npm run build`), start command (`npm start`), and `/api/health` healthcheck.
- [`backend/.env.example`](backend/.env.example) — Reference for required backend environment variables.
- [`frontend/vercel.json`](frontend/vercel.json) — Vite build settings and SPA rewrite (`/(.*) -> /index.html`) so React Router routes (`/bookings`, `/admin`, `/login`) work on page refresh.
- [`frontend/.env.example`](frontend/.env.example) — Reference for `VITE_API_BASE_URL`.

---

## Step 1: Set Up MongoDB Atlas

1. Log in to **MongoDB Atlas** and create a new cluster (the free **M0** tier works).
2. Under **Database Access**, create a database user with **Read and write to any database** permissions (save the username and password).
3. Under **Network Access**, click **Add IP Address** → **Allow Access from Anywhere** (`0.0.0.0/0`).
   > Railway uses dynamic outbound IPs on standard plans, so `0.0.0.0/0` is required for Railway to connect.
4. Click **Connect** → **Drivers** → copy the connection string and add your database name before the `?` query string:
   ```text
   mongodb+srv://<username>:<password>@<cluster-url>/event_ticket_booking?retryWrites=true&w=majority
   ```

---

## Step 2: Deploy the Backend on Railway

1. Push this repository to GitHub (or connect your GitHub repo in Railway).
2. In **Railway**, click **New Project** → **Deploy from GitHub repo** and select this repository.
3. Open the service **Settings**:
   - **Root Directory:** `backend`
   - **Branch:** `release` (or `main`)
   - Railway will automatically pick up `backend/railway.json`.
4. Open the **Variables** tab and add:
   | Variable | Value |
   | :--- | :--- |
   | `NODE_ENV` | `production` |
   | `MONGODB_URI` | Your MongoDB Atlas `mongodb+srv://...` URI |
   | `JWT_SECRET` | A strong random secret (**minimum 16 characters**) |
   | `JWT_EXPIRES_IN` | `24h` |
   | `CORS_ORIGIN` | `http://localhost:5173` (you will update this with your Vercel URL in Step 4) |
   | `ADMIN_NAME` | `System Admin` |
   | `ADMIN_EMAIL` | `admin@eventpulse.local` |
   | `ADMIN_PASSWORD` | A strong admin password |
   *(Do **not** hardcode `PORT` unless needed; Railway injects `PORT` automatically.)*
5. Under **Settings** → **Networking**, click **Generate Domain** to get your backend URL (e.g. `https://eventpulse-api-production.up.railway.app`).
6. Verify the backend is live and connected to Atlas by opening:
   ```text
   https://<your-railway-domain>/api/health
   ```
   Expected response:
   ```json
   { "status": "ok", "database": "connected", "timestamp": "..." }
   ```
7. **Seed the initial Admin account** into MongoDB Atlas:
   - Using Railway CLI:
     ```bash
     railway run npm run seed
     ```
   - Or from your local terminal (temporarily passing your Atlas `MONGODB_URI`):
     ```bash
     MONGODB_URI="mongodb+srv://..." ADMIN_EMAIL="admin@eventpulse.local" ADMIN_PASSWORD="YourStrongPassword!" npm --prefix backend run seed
     ```

---

## Step 3: Deploy the Frontend on Vercel

1. Log in to **Vercel** → **Add New…** → **Project** → import your GitHub repository.
2. Configure Project Settings:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite` (auto-detected via `frontend/vercel.json`)
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Under **Environment Variables**, add:
   | Variable | Value |
   | :--- | :--- |
   | `VITE_API_BASE_URL` | `https://<your-railway-domain>` *(no trailing slash)* |
4. Click **Deploy**. Once deployed, copy your Vercel URL (e.g. `https://eventpulse.vercel.app`).

---

## Step 4: Connect CORS Between Vercel and Railway

1. Go back to **Railway** → your backend service → **Variables**.
2. Update `CORS_ORIGIN` to your exact Vercel URL (comma-separated if you want multiple origins):
   ```text
   https://eventpulse.vercel.app
   ```
3. Railway will automatically redeploy with the updated CORS origin.

---

## Step 5: Smoke-Test Production

1. Open `https://eventpulse.vercel.app`.
2. Sign in with your seeded Admin account (`ADMIN_EMAIL` / `ADMIN_PASSWORD`) and create an upcoming event in `/admin`.
3. Register a new regular user on `/register`, search for the event, book tickets, and test cancellation in `/bookings`.
4. Refresh the browser on `/bookings` and `/admin` to confirm `frontend/vercel.json` SPA rewrites work cleanly.

---

## Troubleshooting

- **CORS error in browser console:** Ensure `CORS_ORIGIN` on Railway matches the exact Vercel origin (`https://...`, no trailing slash).
- **`404 NOT_FOUND` when refreshing `/bookings` or `/admin` on Vercel:** Verify **Root Directory** on Vercel is set to `frontend` so `frontend/vercel.json` is applied.
- **Railway healthcheck failing (`/api/health`):** Check Railway logs for `MONGODB_URI` or `JWT_SECRET` validation errors (`JWT_SECRET` must be at least 16 characters, and Atlas Network Access must allow `0.0.0.0/0`).
