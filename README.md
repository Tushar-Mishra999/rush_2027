# RUSH — College Fest Website

RUSH is the website for our annual college fest. This first version ships a modern, responsive landing page (hero section only) backed by a separate REST API and a Supabase (PostgreSQL) database. The structure is built to grow: more sections, events, registrations and admin tools can be added without restructuring.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js (App Router), React |
| Backend | Node.js + Express.js (REST API) |
| Database | Supabase (PostgreSQL) |
| Hosting | Render (frontend + backend) |
| Version control / CI | GitHub, auto-deploy via Render |

## Folder Structure

```
rush/
├── backend/                  # Express REST API
│   ├── src/
│   │   ├── config/           # env loading, Supabase client
│   │   ├── middleware/       # error handling, (future) auth
│   │   ├── routes/           # route modules (health, ...)
│   │   ├── app.js            # Express app setup
│   │   └── server.js         # entry point
│   ├── .env.example
│   └── package.json
├── frontend/                 # Next.js app
│   ├── app/                  # App Router (layout, page, global CSS)
│   ├── components/           # one component per page section + ScrollMotion
│   ├── config/site.js        # all fest content: events, archive, sponsors, FAQ
│   ├── public/assets/        # logo, stickers, textures and event photos
│   ├── lib/api.js            # backend API helper
│   ├── .env.example
│   └── package.json
├── render.yaml               # Render Blueprint (both services)
├── .gitignore
└── README.md
```

## 1. Local Setup

### Prerequisites
- [Node.js](https://nodejs.org) v20 or newer (includes npm)
- [Git](https://git-scm.com)
- A free [Supabase](https://supabase.com) account (see section 2)

### Clone the repository
```bash
git clone https://github.com/<your-username>/rush.git
cd rush
```

### Install dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

### Configure environment variables
```bash
# from the repo root
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```
(On Windows PowerShell use `Copy-Item` instead of `cp`.)

Then edit the files:

**`backend/.env`**
| Variable | Description |
| --- | --- |
| `PORT` | API port (default `5000`) |
| `CORS_ORIGIN` | Allowed frontend origin(s), comma-separated. Locally `http://localhost:3000` |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (**secret — backend only**) |

**`frontend/.env.local`**
| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend URL. Locally `http://localhost:5000` |

### Connect Supabase
Create a project and copy the keys into `backend/.env` as described in [section 2](#2-supabase-configuration).

### Run locally
Use two terminals:
```bash
# Terminal 1 – backend
cd backend
npm run dev

# Terminal 2 – frontend
cd frontend
npm run dev
```

### Local URLs
| Service | URL |
| --- | --- |
| Frontend | http://localhost:3000 |
| Backend | http://localhost:5000 |
| Health check | http://localhost:5000/api/health |
| DB connectivity check | http://localhost:5000/api/health/db |

## 2. Supabase Configuration

1. Go to [supabase.com](https://supabase.com) → **New project**. Choose a name, a strong database password and a region close to your users.
2. Open **Project Settings → API** and copy:
   - **Project URL** → `SUPABASE_URL`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY`
3. Open the **SQL Editor** and create the table used by the connectivity check:
   ```sql
   create table if not exists health_check (
     id bigint generated always as identity primary key,
     created_at timestamptz default now()
   );
   alter table health_check enable row level security;
   grant all on table public.health_check to service_role;
   ```
4. Restart the backend and open `/api/health/db` — it should report `"database": "connected"`.

> ⚠️ The `service_role` key bypasses Row Level Security. Keep it only in backend environment variables; never commit it or expose it in the frontend.

## 3. GitHub Workflow

First push:
```bash
git init
git add .
git commit -m "Initial commit: RUSH fest website"
git branch -M main
git remote add origin https://github.com/<your-username>/rush.git
git push -u origin main
```

Day-to-day:
```bash
git checkout -b feature/my-change     # work on a branch
git add .
git commit -m "Describe the change"
git push -u origin feature/my-change  # then open a Pull Request into main
```
Merging into `main` triggers an automatic Render deploy (section 4). `.env` files are git-ignored — never commit secrets.

## 4. Deploying to Render

Render hosts both services from this one repository. Pushes to `main` redeploy automatically.

### Option A — Blueprint (recommended)
1. Push the repo to GitHub.
2. In Render: **New → Blueprint**, connect the repo. Render reads `render.yaml` and creates both services.
3. Fill in the prompted environment variables (see below).

### Option B — Manual

**Backend (Web Service)**
- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`
- Health Check Path: `/api/health`
- Env vars: `NODE_ENV=production`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `CORS_ORIGIN` (the frontend's Render URL)

**Frontend (Web Service)**
- Root Directory: `frontend`
- Build Command: `npm install && npm run build`
- Start Command: `npm start`
- Env vars: `NEXT_PUBLIC_API_URL` (the backend's Render URL)

### After the first deploy
1. Deploy the backend and note its URL (e.g. `https://rush-backend.onrender.com`).
2. Set `NEXT_PUBLIC_API_URL` on the frontend to that URL and redeploy it (`NEXT_PUBLIC_*` values are baked in at build time).
3. Set `CORS_ORIGIN` on the backend to the frontend URL.
4. Verify `https://<backend>/api/health` and `/api/health/db`.

> Free-tier Render services sleep after inactivity, so the first request can take ~30–60 seconds.

### Option C — Tiiny Host (static frontend only)
The current landing page does not use the backend API, so it can be hosted as a static export on Tiiny. The API/Supabase backend is not included; deploy it separately on Render if the site later needs API features.

From PowerShell:
```powershell
cd frontend
$env:TIINY_EXPORT = "true"
npm run build
Remove-Item Env:TIINY_EXPORT
Add-Type -AssemblyName System.IO.Compression.FileSystem
$source = (Resolve-Path .\.next-tiiny).Path
$repo = Split-Path (Split-Path $source -Parent) -Parent
$zipPath = Join-Path $repo "rush-tiiny-site.zip"
if (Test-Path $zipPath) { Remove-Item -LiteralPath $zipPath }
$archive = [System.IO.Compression.ZipFile]::Open($zipPath, [System.IO.Compression.ZipArchiveMode]::Create)
try {
  Get-ChildItem $source -File -Recurse | ForEach-Object {
    $entryName = $_.FullName.Substring($source.Length + 1).Replace("\", "/")
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $_.FullName, $entryName, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
  }
} finally {
  $archive.Dispose()
}
```

Upload `rush-tiiny-site.zip` to Tiiny Host. The ZIP uses standard `/` paths and has `index.html` at its root.
Tiiny's current free-plan upload flow only provides a temporary preview for this site; permanent publication requires an eligible paid plan. Do not rely on the temporary preview URL for a live launch.

## Customising

The site uses the RUSH Vol. 12 "Comic Verse" design. Edit [`frontend/config/site.js`](frontend/config/site.js) for all text and data: tagline, register links, events, archive, sponsors, FAQ and contact details. Styles live in `frontend/app/globals.css`, and the scroll animations (laptop screens only) in `frontend/components/ScrollMotion.jsx`. Images are in `frontend/public/assets/`.

<!-- Test commit -->
