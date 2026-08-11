# Security policy

## Data ownership

HomeOS uses Supabase authentication and PostgreSQL row-level security. Every inventory row carries a `user_id`, and the included policies restrict reads and writes to `auth.uid() = user_id`.

The application uses only the Supabase anonymous public key in the browser. It does not require or accept a Supabase service-role key.

## Secrets

Never commit `.env.local`, database passwords, service-role keys, access tokens, private URLs, real inventory exports, document files, photographs, or personal location maps.

The public repository contains synthetic demo data only.

## Reporting a vulnerability

Use a private GitHub security advisory. Do not include credentials, personal inventory data, or authentication links in a public issue.
