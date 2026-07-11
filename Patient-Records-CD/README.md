# Patient Records — City General Clinic

A clinic patient records management system built with Next.js, deployed on Cloudflare Workers with D1 (SQLite). Username/password authentication with JWT sessions, role-based access (super admin + staff), and paginated patient records.

**Live:** https://clinic-app.thisaratharindaciscoitn.workers.dev

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Runtime | Cloudflare Workers (via OpenNext) |
| Database | Cloudflare D1 (SQLite) |
| Auth | PBKDF2 password hashing, JWT sessions (jose) |
| Styling | Tailwind CSS 3 |
| Icons | Tabler Icons |

## Features

- **Authentication** — username + password login with JWT sessions (httpOnly cookies), "remember me" support
- **Role-based access** — `super_admin` can manage users; `staff` can manage patients
- **Patient records** — full CRUD with search (by name or ID), pagination (10 per page)
- **User management** — super admin creates staff/super_admin accounts via UI
- **MD5 password reset** — super admin passwords can be reset directly in D1 using MD5; auto-upgrades to PBKDF2 on next login
- **No signup** — accounts only created by super admin

## Project Structure

```
├── app/
│   ├── (app)/                  # Protected routes (require auth)
│   │   ├── layout.tsx          # Top nav bar + session guard
│   │   ├── page.tsx            # Patient records dashboard
│   │   └── users/page.tsx      # User management (super_admin only)
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts  # POST — authenticate
│   │   │   └── logout/route.ts # POST — clear session
│   │   ├── patients/
│   │   │   ├── route.ts        # GET (paginated), POST (create)
│   │   │   └── [id]/route.ts   # PUT (update), DELETE
│   │   └── users/route.ts      # GET (list), POST (create) — super_admin only
│   ├── login/page.tsx          # Public login page
│   ├── layout.tsx              # Root HTML layout
│   └── globals.css             # Tailwind + custom styles
├── components/
│   ├── LoginPage.tsx           # Login form
│   ├── PatientsPage.tsx        # Patient list + search + pagination
│   ├── PatientCard.tsx         # Individual patient card
│   ├── PatientForm.tsx         # Add/edit patient form
│   └── UsersPage.tsx           # User list + create form
├── lib/
│   ├── auth/
│   │   ├── db.ts               # getEnv() — Cloudflare bindings / local SQLite
│   │   ├── password.ts         # PBKDF2 hashing + MD5 legacy support
│   │   ├── session.ts          # JWT create/verify
│   │   └── getSession.ts       # Server-side session helpers
│   ├── patientApi.ts           # Client-side API wrapper
│   └── types.ts                # Patient, PatientDraft
├── scripts/
│   ├── create-super-admin.ts   # CLI: generate INSERT for super_admin
│   └── fix-chunks.ts           # Post-build: fix Turbopack Windows chunk names
├── schema.sql                  # D1 table definitions
├── wrangler.toml               # Cloudflare Worker + D1 config
├── dev.vars                    # Local secrets (AUTH_SECRET)
└── next.config.js              # Next.js config
```

## Getting Started

### Prerequisites

- Node.js 22+
- Cloudflare account with Wrangler CLI authenticated (`npx wrangler login`)

### Local Development

```bash
# Install dependencies
npm install

# Set up local D1 database
npx wrangler d1 execute clinic-db --local --file=./schema.sql

# Create super admin (Windows PowerShell)
npx tsx scripts/create-super-admin.ts admin "Admin@123" | Out-File -Encoding utf8 super-admin.sql
npx wrangler d1 execute clinic-db --local --file=./super-admin.sql
Remove-Item super-admin.sql

# Start dev server
npx next dev
```

Open http://localhost:3000 and log in with `admin` / `Admin@123`.

The local dev server uses `better-sqlite3` to directly access the D1 SQLite file at `.wrangler/state/v3/d1/`. No Cloudflare account needed for local dev.

### Production Deployment

```bash
# Set AUTH_SECRET (one-time)
npx wrangler secret put AUTH_SECRET
# Enter: a-random-secret-at-least-32-chars

# Create remote D1 tables (one-time)
npx wrangler d1 execute clinic-db --remote --file=./schema.sql

# Create super admin on remote
npx tsx scripts/create-super-admin.ts admin "Admin@123" | Out-File -Encoding utf8 super-admin.sql
npx wrangler d1 execute clinic-db --remote --file=./super-admin.sql
Remove-Item super-admin.sql

# Build and deploy
npx opennextjs-cloudflare build
npx wrangler deploy

# Or use the combined script:
npm run deploy
```

## Database Schema

### `users`
| Column | Type | Notes |
|--------|------|-------|
| id | TEXT PK | UUID |
| username | TEXT UNIQUE | Lowercase |
| password_hash | TEXT | PBKDF2 or legacy MD5 |
| role | TEXT | `'staff'` or `'super_admin'` |
| created_at | TEXT | ISO timestamp |

### `patients`
| Column | Type | Notes |
|--------|------|-------|
| id | TEXT PK | UUID |
| name | TEXT | Indexed |
| age | INTEGER | Nullable |
| address | TEXT | |
| id_no | TEXT | National ID, indexed |
| phone | TEXT | |
| visit | TEXT | Date string |
| diagnosis | TEXT | |
| note | TEXT | |
| created_by | TEXT | FK → users(id) |
| created_at | TEXT | ISO timestamp |
| updated_at | TEXT | ISO timestamp |

## Authentication Flow

1. User submits username + password → `POST /api/auth/login`
2. Server queries D1 for user, verifies PBKDF2 hash (or MD5 → auto-upgrades)
3. JWT signed with HS256, set as `httpOnly` `secure` `sameSite:lax` cookie
4. Protected routes call `requireSession()` → verifies JWT → redirects to `/login` if invalid
5. Logout clears cookie → redirects to `/login`

**Roles:**
- `super_admin` — access to `/users` for account management
- `staff` — patient CRUD only

## Super Admin Password Reset

The super admin password can only be changed via direct D1 SQL:

```bash
# Generate an MD5 hash of the new password:
# echo -n "newpassword" | md5sum   →   5d41402abc4b2a76b9719d911017c592

# Update in D1:
npx wrangler d1 execute clinic-db --remote --command="UPDATE users SET password_hash = '5d41402abc4b2a76b9719d911017c592' WHERE username = 'admin';"
```

On next login, the MD5 hash is **automatically upgraded** to PBKDF2-SHA256 (100,000 iterations).

## API Routes

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/login` | No | Authenticate, set session cookie |
| POST | `/api/auth/logout` | No | Clear session, redirect to login |
| GET | `/api/patients?page=1&limit=10&q=` | Session | List/search patients (paginated) |
| POST | `/api/patients` | Session | Create patient |
| PUT | `/api/patients/[id]` | Session | Update patient |
| DELETE | `/api/patients/[id]` | Session | Delete patient |
| GET | `/api/users` | super_admin | List all users |
| POST | `/api/users` | super_admin | Create new user |

## Notes

- **Windows builds**: Next.js 15 (webpack) is used instead of Next.js 16 (Turbopack) to avoid chunk naming issues on Windows with Cloudflare Workers
- **PBKDF2 iterations**: Limited to 100,000 (Cloudflare Workers CPU limit)
- **Local dev**: `better-sqlite3` provides D1-compatible SQLite access without Wrangler
