<div align="center">

<img src="artifacts/lifelink-blood/public/favicon.svg" alt="LifeLink Logo" width="80" height="80">

# LifeLink Blood Emergency

**Real-time blood donation and emergency response platform**

Connecting donors with patients across Pakistan and South Asia — in minutes, not hours.

[![Live Site](https://img.shields.io/badge/Live%20Site-lifelinks.site-C91544?style=flat-square)](https://lifelinks.site)
[![Frontend](https://img.shields.io/badge/Frontend-Angular%2019%20+%20Vite-DD0031?style=flat-square)](https://angular.dev)
[![Backend](https://img.shields.io/badge/Backend-ASP.NET%20Core%208-512BD4?style=flat-square)](https://dotnet.microsoft.com)
[![Database](https://img.shields.io/badge/Database-PostgreSQL-336791?style=flat-square)](https://www.postgresql.org)
[![AI](https://img.shields.io/badge/AI-Gemini%20Multimodal-4285F4?style=flat-square)](https://ai.google.dev)

</div>

---

## What is LifeLink?

LifeLink is a full-stack web and PWA platform that solves the critical blood supply crisis in Pakistan and South Asia. When someone needs blood urgently, the platform matches them with compatible donors nearby, opens a private chat between them, and sends automated family SOS alerts — all within minutes.

**The problem:** Millions of patients need blood transfusions every year. Hospital blood banks run dry. Families broadcast desperate WhatsApp messages to no avail. There is no centralised, searchable donor registry.

**The solution:** LifeLink — a live, deployed platform with 30+ REST API endpoints, 7-language support, AI-powered health guidance, and offline PWA capabilities.

---

## Features

| Module | Description |
|--------|-------------|
| **Donor Registry** | Verified donor profiles searchable by blood group, city, and availability |
| **Blood Requests** | Emergency requests with unique codes, auto-alerts to compatible donors |
| **Match Room Chat** | Private real-time messaging between matched donor and patient |
| **Family SOS Alert** | One-tap GPS coordinate email to the entire family circle |
| **Elder Care** | Medicine reminders, dose logs, and SOS for elderly family members |
| **Hospital Directory** | Live bed and oxygen availability for hospitals across Pakistan |
| **AI Health Assistant** | Multimodal Gemini AI — analyzes text, symptom/prescription images, PDF medical reports & invoices 24/7 |
| **7 Languages** | English, Urdu, Punjabi, Pashto, Sindhi, Balochi, Chinese |
| **PWA / Offline Mode** | Service Worker caching — critical features work without internet |
| **Admin Panel** | Users, hospitals, settings, and platform stats |

---

## Tech Stack

### Frontend (`artifacts/lifelink-blood`)
- **Angular 19** with standalone components (no Angular CLI)
- **Vite** build tool — ESM, HMR, fast dev server
- **TypeScript** throughout
- **Service Worker** for PWA/offline support
- **i18n** — 7 languages with runtime switching

### Backend (`artifacts/api-server`)
- **ASP.NET Core 8** (C#) — Minimal APIs
- **Npgsql** — direct PostgreSQL access (no ORM)
- **JWT** authentication with HttpOnly cookies
- **Google OAuth 2.0** — server-side code flow
- **SMTP email** — Family SOS alerts, password reset
- **30+ REST endpoints** across all features

### Database
- **PostgreSQL** hosted on Supabase
- **12 relational tables** — donors, requests, matches, hospitals, elder care, messages, etc.

### AI
- **Gemini Multimodal API** (`gemini-4-hydrogen`) — text, image (JPG/PNG/WebP/GIF), and PDF (up to 6 MB) analysis
- Summarizes CBC/lab reports, discharge summaries, prescriptions, and medical invoices
- Urgent symptom triage with 1122 emergency escalation and Roman Urdu / Urdu / English support

### Infrastructure
- **Replit** hosting (web + API server workflows)
- **Supabase** managed PostgreSQL
- **Google Cloud** OAuth credentials

---

## Project Structure

```
lifelink/
├── artifacts/
│   ├── lifelink-blood/          # Angular 19 + Vite frontend
│   │   ├── src/
│   │   │   ├── angular-app.ts   # Main Angular app (components, routes, i18n)
│   │   │   ├── pages/           # Routed page components
│   │   │   └── styles/          # Global CSS
│   │   ├── public/              # Static assets (favicon, SW manifest)
│   │   └── vite.config.ts
│   │
│   ├── api-server/              # ASP.NET Core 8 backend
│   │   ├── dotnet/
│   │   │   ├── Program.cs       # All API routes + middleware
│   │   │   ├── HealthAssistantService.cs  # Groq AI integration
│   │   │   ├── EmailNotificationService.cs # SMTP notifications
│   │   │   └── *.csproj
│   │   └── src/                 # Node.js proxy middleware
│   │
│   └── lifelink-pitch/          # Hackathon pitch deck (Blueprint theme)
│       ├── src/pages/slides/    # 10 slide components
│       └── src/data/slides-manifest.json
│
├── lib/                         # Shared TypeScript utilities
├── pnpm-workspace.yaml          # pnpm monorepo config
├── .env.example                 # Environment variable template
└── LIFELINK_TUTORIAL.md         # Full technical tutorial (English)
```

---

## Getting Started

### Prerequisites

- **Node.js** 20+ and **pnpm** 9+
- **.NET SDK** 8.0+
- A **Supabase** project (free tier works)
- **Google Cloud** OAuth 2.0 credentials
- A **Groq** API key (free tier available)

### 1. Clone the repo

```bash
git clone https://github.com/muzammilzahid010/LifeLink-Blood-Emergency.git
cd LifeLink-Blood-Emergency
```

### 2. Set up environment variables

```bash
cp .env.example .env
# Edit .env with your real values — see .env.example for all required keys
```

### 3. Install dependencies

```bash
pnpm install
```

### 4. Start the frontend

```bash
pnpm --filter @workspace/lifelink-blood run dev
```

The Angular + Vite dev server starts on `http://localhost:5173`.

### 5. Start the API server

```bash
dotnet run --project artifacts/api-server/dotnet/dotnet.csproj --urls http://0.0.0.0:3001
```

The ASP.NET Core API starts on `http://localhost:3001`.

---

## Environment Variables

Copy `.env.example` to `.env`. See that file for full descriptions. Key variables:

| Variable | Description |
|----------|-------------|
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_ANON_KEY` | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server only) |
| `SUPABASE_DB_URL` | Direct PostgreSQL connection string |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `SESSION_SECRET` | Random string for signing JWT session tokens |
| `SMTP_USERNAME` | SMTP username for email alerts |
| `SMTP_PASSWORD` | SMTP password |
| `SMTP_FROM_EMAIL` | From address for outgoing emails |
| `GROQ_API_KEY` | Groq API key for AI health assistant |
| `APP_BASE_URL` | Base URL of the deployed app |

**Never commit `.env` — it is in `.gitignore`.**

---

## API Overview

All endpoints are served by the ASP.NET Core backend. Authenticated routes require a valid JWT in the `session` HttpOnly cookie (set automatically on login).

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/auth/google` | Start Google OAuth flow |
| `GET` | `/api/auth/google/callback` | Google OAuth callback |
| `POST` | `/api/auth/logout` | Clear session cookie |
| `GET` | `/api/auth/me` | Current user profile |
| `POST` | `/api/donors` | Create donor profile |
| `GET` | `/api/donors` | List donors (filterable by blood group/city) |
| `POST` | `/api/blood-requests` | Create emergency blood request |
| `GET` | `/api/blood-requests` | List open requests |
| `POST` | `/api/blood-requests/:id/respond` | Donor responds to request |
| `GET` | `/api/match-rooms/:id` | Get match room + messages |
| `POST` | `/api/match-rooms/:id/messages` | Send message in match room |
| `POST` | `/api/sos/family` | Send GPS SOS email to family |
| `GET` | `/api/hospitals` | List hospitals with live status |
| `POST` | `/api/elder-care/reminders` | Create medicine reminder |
| `POST` | `/api/health-assistant/chat` | AI health chat (Groq) |
| `GET` | `/api/admin/overview` | Admin stats (admin only) |
| `GET` | `/api/admin/users` | All users (admin only) |

---

## Database Schema

The PostgreSQL database has 12 tables:

- `users` — signed-in users via Google OAuth
- `donor_profiles` — blood donor registration details
- `blood_requests` — emergency blood requests
- `blood_request_responses` — donor responses / matches
- `match_rooms` — paired donor-patient chat rooms
- `messages` — chat messages within match rooms
- `hospitals` — hospital directory with live availability
- `family_contacts` — SOS email contacts per user
- `elder_care_profiles` — elder profiles
- `medicine_reminders` — scheduled medicine reminders
- `dose_logs` — medicine dose history
- `health_chat_history` — AI assistant conversation logs

Full schema is in `LIFELINK_TUTORIAL.md`.

---

## Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit with clear messages
4. Push and open a Pull Request

**Security note:** Never commit API keys, tokens, or passwords. Use `.env` locally (it is gitignored) and configure secrets in your hosting platform's environment.

---

## Credits & Mentions

- Tagged & recognized: **[@dnotifier-ai](https://github.com/dnotifier-ai)**

---

## License

MIT — see [LICENSE](LICENSE) for details.

---

<div align="center">

Built with care for Pakistan — **[lifelinks.site](https://lifelinks.site)**

</div>
