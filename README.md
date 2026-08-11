# HomeOS

A private, self-hostable spatial index for the things in your home.

HomeOS turns rooms, furniture, shelves, and containers into searchable coordinates. It can run immediately with synthetic demo data or connect to a Supabase project owned by the person deploying it.

**[Open the live synthetic demo](https://nikamatveeva.github.io/homeos-personal-inventory/)**

![HomeOS shown on laptop and phone](docs/assets/homeos-devices.png)

## Product overview

![HomeOS dashboard](docs/assets/homeos-dashboard.png)

HomeOS answers a simple operational question: **where does this object live?** Instead of storing an unstructured list, each item receives a readable address such as `Study · Bookcase A · Shelf 2`.

The interface provides:

- a spatial dashboard generated from the most-used locations;
- six inventory collections: library, wardrobe, first aid, documents, pantry, and everything else;
- global search across names, notes, and locations;
- category filters and quantity tracking;
- a location-first view of the home;
- browser-local demo persistence;
- passwordless Supabase authentication;
- owner-only database access through row-level security;
- responsive desktop and mobile layouts.

## Screens

| Inventory | Locations |
|---|---|
| ![HomeOS inventory](docs/assets/homeos-inventory.png) | ![HomeOS locations](docs/assets/homeos-locations.png) |

## Two data modes

### Demo mode

Demo mode is the default. It needs no account, API key, or database. The application loads a deliberately synthetic inventory and stores any changes in the current browser's `localStorage`.

```env
NEXT_PUBLIC_DATA_MODE=demo
```

### Supabase mode

Supabase mode is intended for a personal deployment. Each person signs in through a one-time email link and can access only rows carrying their own authenticated user ID.

```env
NEXT_PUBLIC_DATA_MODE=supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

No service-role key is used by the application.

## Run locally

Requirements: Node.js 20 or later.

```bash
git clone https://github.com/nikamatveeva/homeos-personal-inventory.git
cd homeos-personal-inventory
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. The default configuration starts in demo mode.

## Connect your own Supabase database

1. Create a new Supabase project.
2. Open the SQL Editor and run [`supabase/schema.sql`](supabase/schema.sql).
3. In **Authentication → URL Configuration**, add your deployment URL as a redirect URL.
4. Copy `.env.example` to `.env.local`.
5. Set `NEXT_PUBLIC_DATA_MODE=supabase`.
6. Add the project URL and anonymous public key.
7. Restart or redeploy the application.

The SQL migration creates one `items` table and four RLS policies for owner-only select, insert, update, and delete operations.

## Deploy

HomeOS exports as a static Next.js application and can be deployed to GitHub Pages, Vercel, Netlify, Cloudflare Pages, or any static host. The repository includes a GitHub Pages workflow for the synthetic demo.

For a private deployment:

- add the three environment values from `.env.example`;
- keep preview and production redirect URLs in the Supabase allowlist;
- do not add a service-role key;
- keep real inventory exports and photographs outside the repository.

## Data model

```mermaid
erDiagram
    AUTH_USER ||--o{ ITEM : owns
    AUTH_USER {
      uuid id PK
      string email
    }
    ITEM {
      uuid id PK
      uuid user_id FK
      string name
      string category
      string location
      string details
      int quantity
      string accent
      timestamptz created_at
    }
```

Locations are stored as readable paths instead of a rigid floor-plan hierarchy. This keeps the system usable across apartments, houses, studios, storage units, and other spaces without a migration for every layout change.

## Privacy boundary

This public repository was built as an independent privacy-safe edition. It does not contain data, assets, environment files, database identifiers, document metadata, photographs, or Git history from any private HomeOS installation.

All sample objects and locations are synthetic.

## Technology

- Next.js 16 and React 19
- TypeScript in strict mode
- Supabase Auth and PostgreSQL
- Row-level security
- CSS without a component framework

## Project structure

```text
src/
├── app/                 Next.js shell and visual system
├── components/          HomeOS application UI
└── lib/                 Types, demo data, and Supabase client
supabase/
└── schema.sql           Database schema and RLS policies
docs/
└── assets/              Screenshots captured from the running app
```

## License

MIT
