# THAE interactive prototype

Brief: `readme.md`. All data is fictional and stored only in your browser.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # business rules
npm run typecheck
npm run lint
npm run build
```

## Demo accounts (account menu, top right)

| Person | Role | Area |
| --- | --- | --- |
| Maya Chen | Customer | `/account` |
| Nadia Karim | Provider owner (Northline) | `/provider` |
| Ben Ortiz | Dispatcher (Northline) | `/provider` |
| Arun Mehta | Technician (Northline) | `/technician` |
| Irene Walsh | Platform administrator | `/admin` |

Switching accounts is not authentication. "Reset demo data" in the same menu restores the seed.

## Walkthrough

1. Maya sends a request to Northline.
2. Nadia or Ben accepts it and assigns Arun.
3. Arun accepts, travels, starts work, adds a photo and submits the report.
4. Maya reads the report and leaves a review.

## Structure

- `src/types` entities
- `src/mocks` seed data
- `src/lib/domain.ts` workflow and permission rules (pure functions)
- `src/lib/mock-api.ts` data access and localStorage
- `src/features/*` screens; `src/app` thin routes

## Assumptions to confirm

- Only section 16 of the specification was available.
- Currency (USD), area names and language (English) are placeholders: `src/lib/constants.ts`, `src/mocks`.
- Only Northline has provider and technician demo logins.

## Moving to production

Replace `mock-api.ts` with server-backed calls. Reads are currently synchronous (`useStore`), so
screens will also need server data loading. Enforce the rules in `domain.ts` on the server, add real
authentication, database transactions and object storage for photos.

## Deploy (Vercel)

No environment variables, database or other services are needed.

1. Open https://vercel.com/new/clone?repository-url=https://github.com/maisa624/thae
   (this creates a copy), or use **Add New → Project → Import** at https://vercel.com/new
   to deploy this repository directly, which redeploys on every push.
2. Keep the detected **Next.js** settings and press **Deploy**.

Each visitor gets their own demo data in their browser, so changes made on one device
do not appear on another.
