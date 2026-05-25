# Star Assurance Web Dashboard (React)

React + TypeScript + Vite version of the Angular admin dashboard.

Implemented parity baseline:
- JWT login with localStorage keys `star_token` and `star_user`
- Protected admin routes
- API client with token attach, loading overlay, and error toasts
- Modules/routes: dashboard, requests, request detail, claims verification, forecast, contracts, analytics

UI integration baseline:
- Tailwind CSS configured (v3)
- shadcn-style structure with `components.json`
- `cn` helper in `src/lib/utils.ts`
- Sign-in card component in `src/components/ui/sign-in-card-2.tsx`

## Setup

1. Install dependencies:

   npm install

2. Optional API URL override:

   Create `.env` and set:

   VITE_API_BASE_URL=http://localhost:3000/api

3. Run development server:

   npm run dev

4. Build production bundle:

   npm run build

## shadcn Notes

This project now follows the shadcn convention with component aliasing and a dedicated UI folder.

- Default components path in this codebase: `src/components`
- Required shadcn UI path: `src/components/ui`

Why `src/components/ui` matters:
- It keeps generated and shared primitives isolated from feature components.
- It matches shadcn CLI defaults and alias imports (`@/components/ui/*`).
- It prevents future merge conflicts when adding more shadcn components.

If you need to run shadcn CLI later:

1. `npx shadcn@latest init`
2. Keep aliases pointing to `@/components`, `@/components/ui`, and `@/lib/utils`

## Route Mapping

- /login
- /signup
- /dashboard
- /requests
- /requests/:id
- /claims-verification
- /forecast
- /contracts
- /analytics
