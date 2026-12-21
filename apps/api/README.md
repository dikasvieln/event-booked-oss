# Event Flow API

NestJS API foundation for Event Flow. Feature modules for orders, payments,
events, ticket types, users, check-in, and notifications are scaffolds; they do
not yet implement persistence or business operations.

## Setup

From the monorepo root:

```powershell
Copy-Item apps/api/env.example apps/api/.env
```

Set `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `apps/api/.env`. The API listens
on port 3001 by default.

Start the API with `pnpm --filter api start:dev`. The root `pnpm dev` command
starts both the API and web app.

## Authentication

- `GET /` and `GET /health` are public.
- All other routes require a valid Supabase access token in the
  `Authorization: Bearer <token>` header.
- `@Public()` opts a controller or route out of authentication.
- `@Roles('organizer')` restricts a route to trusted `app_metadata` roles.
- `@CurrentUser()` provides the verified user in a controller.
- `GET /auth/me` returns the verified user's ID, email, and effective roles.

The API looks up the token with Supabase Auth and does not trust role values
from editable `user_metadata`. Configure role claims using a trusted
administrative workflow. New accounts without trusted role claims receive the
`attendee` role; the registration form's organizer choice records a
`requested_role` in user metadata and does not grant organizer access.

To grant a role, create the account first, then update its trusted
`raw_app_meta_data` in the Supabase SQL editor. For example, replace the email
below with the administrator account you intend to use:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
  || '{"role":"admin","roles":["admin","organizer"]}'::jsonb
where email = 'admin@example.com';
```

This account receives admin and organizer permissions. Sign out and back in
after changing the role so Supabase issues a fresh token.
Do not grant admin roles from the public signup flow or expose a service-role
key in the web app. The event, organizer, and admin management modules remain
scaffolds; role claims secure future API operations but do not implement event
management by themselves. API guards are the authorization boundary; the web
role store is only for role-aware UI.

## Checks

```bash
pnpm --filter api build
pnpm --filter api lint
pnpm --filter api typecheck
pnpm --filter api test
pnpm --filter api test:e2e
```

Database connections, Drizzle schema/migrations, order processing, payment
webhooks, and background jobs still need implementation.
