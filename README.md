# Life Compass

A personal life-tracking app built with Next.js and Supabase. Track your goals, decisions, habits, needs, and weekly check-ins — all in one place.

## Features

- **Wheel of Life** — visualize and score key life areas with a radar chart
- **Goals** — create and track personal goals with progress updates
- **Check-ins** — weekly reflection stepper with history
- **Decisions** — log important decisions and their outcomes
- **Needs** — track personal needs and how well they're being met
- **Health** — log health-related entries
- **Avoided** — record things you successfully avoided
- **Quarterly review** — guided quarterly planning stepper

## Tech Stack

- [Next.js](https://nextjs.org) (App Router)
- [Supabase](https://supabase.com) (auth + database)
- [Tailwind CSS](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com) components

## Getting Started

1. Clone the repo and install dependencies:

```bash
npm install
```

2. Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

3. Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Database

SQL migrations are in `supabase/migrations/`. Run them against your Supabase project to set up the schema.
