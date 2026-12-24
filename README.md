# Agenda WS: Web

Web app for the Agenda WS booking platform: an admin panel for the business and a public booking page for its customers.

API: [ws_appointments_backend](https://github.com/WallyssonSousa/ws_appointments_backend)

## Features

- Five-step onboarding: business, contact, hours and first service
- Daily agenda with real availability, confirmation, cancellation and no-show
- Customers with history, services, business hours and financial records
- Public booking page (`/agendar/[slug]`) and assistant chat (`/assistente/[slug]`)
- Menus and screens that follow the business's plan

## Tech stack

Next.js (App Router) · React · TypeScript · Tailwind CSS · Radix UI · Zod

## Getting started

Requires Node.js 20+ and the API running. Create a `.env.local` file:

```bash
NEXT_PUBLIC_API_URL=http://localhost:3333
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

```bash
npm install
npm run dev
```

Open http://localhost:3000 and create an account at `/register`.

## Technical decisions

- **One API module per resource.** Screens never call `fetch` directly, and the client renews the token on a 401.
- **The backend owns authorization.** Route protection in the middleware is only for user experience.
- **Shared UI components.** Dialogs, form fields, and empty, loading and error states come from one set.

## Status

MVP complete, not deployed. The interface is in Portuguese. Next: automated tests and a weekly calendar view.
