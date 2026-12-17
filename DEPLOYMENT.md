# CAPTURES BY VAMSHI — Deployment & Studio Guide

## Brand & Studio Identity
- **Brand:** CAPTURES BY VAMSHI
- **Photographer:** Vamshi Teja
- **Phone / WhatsApp:** `7730868335` (`917730868335`)
- **Email:** `kommuvamshi4@gmail.com`
- **Tagline:** Every Frame Has a Story.

## Running Locally (Zero External Setup Required)
1. Install dependencies (already installed):
   ```bash
   npm install
   ```
2. Start both the Express API + SQLite database (`http://localhost:4000`) and Vite frontend (`http://localhost:5173`):
   ```bash
   npm run dev
   ```
3. Open the public website at `http://localhost:5173`
4. Open the Admin Dashboard at `http://localhost:5173/admin`
   - Default Admin Email: `kommuvamshi4@gmail.com`
   - Default Admin Password: `Vamshi@Studio2026`
   *(Change your password immediately inside **Admin Dashboard → Profile & Security** or via `.env`.)*

## Deploying to Production (Vercel + Backend / Supabase)
1. **Database & Storage (Supabase PostgreSQL):**
   - Create a project on [Supabase](https://supabase.com).
   - Run `supabase/schema.sql` in the **Supabase SQL Editor** to create all 9 tables, Row Level Security (RLS) policies, and `studio-images` / `studio-videos` storage buckets.
   - Add `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to your backend `.env` (never expose `SUPABASE_SERVICE_ROLE_KEY` in frontend code).
2. **Backend Hosting (Render / Railway / Fly.io):**
   - Deploy the Node.js + Express backend with `npm start` (`node --experimental-strip-types server/index.ts`).
   - Set environment variables: `PORT`, `CLIENT_ORIGIN`, `JWT_SECRET`, `ADMIN_DEFAULT_EMAIL`, `ADMIN_DEFAULT_PASSWORD`.
3. **Frontend Hosting (Vercel):**
   - Update `vercel.json` with your deployed backend URL in `/api/(.*)` rewrite (or configure `VITE_API_URL` if serving from a separate origin).
   - Build command: `npm run build` | Output directory: `dist`.
