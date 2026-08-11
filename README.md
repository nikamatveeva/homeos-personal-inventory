# Home OS

A privacy-safe, self-hostable edition of a working household catalog.

**[Open the live synthetic demo](https://nikamatveeva.github.io/homeos-personal-inventory/)**

Home OS keeps six parts of a household in one searchable interface: books, wardrobe, medicine, documents, cosmetics, and everything else. Each record has a human-readable storage location, optional notes and tags, and module-specific context such as an author, brand, or item type.

## Features

- six color-coded household modules;
- home overview with counts and recently added records;
- cross-module search;
- precise room / furniture / shelf locations;
- responsive mobile navigation;
- light and dark themes;
- local demo persistence;
- built-in inventory assistant for the demo;
- passwordless Supabase authentication;
- owner-only database access enforced by row-level security.

## Product screens

### Home dashboard

![Home OS dashboard](docs/assets/homeos-dashboard.png)

### Library

![Home OS library](docs/assets/homeos-library.png)

## Built-in AI agent

Home OS includes a conversational inventory agent. A person can ask a natural-language question such as “Where are my spare keys?” and receive the exact saved storage location without navigating through modules or filters.

The public demo runs a deterministic local retrieval flow over synthetic records, so it needs no external AI credential. A private deployment can replace this adapter with an LLM or agent endpoint while keeping database access behind the same authenticated boundary.

![Home OS AI agent finding an object](docs/assets/homeos-ai-agent.png)

### Mobile interface

| Home | Library |
|---|---|
| ![Home OS mobile dashboard](docs/assets/homeos-mobile.png) | ![Home OS mobile library](docs/assets/homeos-mobile-library.png) |

## Privacy-safe public edition

This repository is an independent public edition. It contains no records, photographs, documents, environment files, database identifiers, credentials, personal locations, names, or Git history from any private Home OS installation.

All demo data and storage locations are synthetic.

## Data modes

### Demo

The default mode requires no account or database. Changes are stored only in the current browser.

```env
NEXT_PUBLIC_DATA_MODE=demo
```

### Supabase

For a personal installation, connect a Supabase project you own:

```env
NEXT_PUBLIC_DATA_MODE=supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

The browser uses only the anonymous public key. A service-role key must never be added to this application.

## Run locally

Requirements: Node.js 20.9 or later.

```bash
git clone https://github.com/nikamatveeva/homeos-personal-inventory.git
cd homeos-personal-inventory
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Connect your database

1. Create a new Supabase project.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the SQL Editor.
3. Add your deployment URL to **Authentication → URL Configuration**.
4. Copy `.env.example` to `.env.local`.
5. Set `NEXT_PUBLIC_DATA_MODE=supabase` and add the public project values.
6. Restart or redeploy the application.

The included policies restrict every read and write to rows where `auth.uid() = user_id`.

## Deploy

Home OS exports as a static Next.js application. It can be hosted on GitHub Pages, Vercel, Netlify, Cloudflare Pages, or another static platform. The repository includes a GitHub Pages workflow for the synthetic demo.

## Technology

- Next.js 16 and React 19
- TypeScript
- Supabase Auth and PostgreSQL
- PostgreSQL row-level security
- framework-free responsive CSS

## License

MIT
