# LifeLink Blood Emergency

Pakistan-wide donor registration, eligibility screening, emergency blood requests, rule-based matching, alerts, donation history, and admin operations.

## Run & Operate

- **LifeLink Frontend** workflow: `cd artifacts/lifelink-blood && PORT=5173 BASE_PATH=/ pnpm run dev` (proxies `/api` to `http://127.0.0.1:8080`)
- **LifeLink Server** workflow: builds `@workspace/lifelink-blood` and runs `dotnet run --project artifacts/api-server/dotnet/dotnet.csproj --no-launch-profile --urls http://0.0.0.0:$PORT` on port 8080
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `dotnet run --project artifacts/api-server/dotnet/dotnet.csproj -- --seed-hospitals` — seed initial Pakistan hospital directory records
- Database selection: `DB_PROVIDER=replit` (currently active in shared env) uses Replit's built-in PostgreSQL (`DATABASE_URL`); remove `DB_PROVIDER` or set `DB_PROVIDER=supabase` to use `SUPABASE_DB_URL`
- Clerk keys are auto-provisioned by Replit-managed Clerk; do not request or hardcode them manually

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Web: Angular 19 standalone SPA, Vite, TypeScript
- API: ASP.NET Core 8 Web API with Npgsql
- Auth: Replit Auth (OpenID Connect with PKCE S256) with HttpOnly signed browser session cookies (`ll_session`)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: Vite/esbuild for the SPA; `dotnet publish` for the API

## Where things live

- `artifacts/lifelink-blood` — user-facing app and page routes
- `artifacts/api-server/dotnet` — authoritative ASP.NET Core API and PostgreSQL access
- `artifacts/api-server/src` — preserved Express implementation for rollback/parity comparison
- `artifacts/api-server/src/services` — original eligibility, matching, AI-assist, and demo seed logic
- `lib/api-spec/openapi.yaml` — source of truth for API contracts
- `lib/db/src/schema/lifelink.ts` — current relational schema

## Architecture decisions

- Rule-based compatibility, eligibility, permissions, and workflow logic remain authoritative; AI only classifies, flags, or explains.
- Donor contact details are masked in API responses until an authorized contact flow is implemented.
- Supabase Postgres is now the preferred database when `SUPABASE_DB_URL` is present. Supabase Auth, RLS, Storage, and Realtime still need their own implementation.
- Clerk handles browser sign-in/sign-up at `/sign-in` and `/sign-up`; dashboard, alerts, admin, and profile pages require a signed-in session.

## Product

- Register or update a donor profile with Pakistan-specific locations and phone formats.
- Screen basic eligibility with a prominent non-diagnostic disclaimer.
- Create critical, urgent, or normal blood requests and receive ranked donor matches.
- Receive and respond to in-app emergency alerts, record donations, and view donor/admin dashboards.

## User preferences

- Supabase secrets are stored through Replit Secrets; never paste connection strings or keys into chat or source files.

## Gotchas

- Update `lib/api-spec/openapi.yaml` before API/frontend contract changes, then rerun codegen.
- `SUPABASE_DB_URL` takes precedence over `DATABASE_URL`; keep the fallback until the Supabase migration is verified.
- Clerk development-key warnings are expected in preview; development and production Clerk user stores are separate.
- Angular is intentionally run through Vite/JIT because the Angular CLI dependency chain is blocked by the workspace package firewall; keep `experimentalDecorators` enabled and load `@angular/compiler` before bootstrap.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
