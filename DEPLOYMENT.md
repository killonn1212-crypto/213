# Two-domain Vercel deployment

The customer UI remains at `/` and reads the AED data from the public read-only API. The previous-version management site is included under `admin-site/` so it can be deployed as a separate Vercel project.

To use two domains from this same source:

1. Create a Vercel project for the customer site using the repository root. Add `DATABASE_URL` and attach the customer domain.
2. Create a second Vercel project from the same repository. Set its Root Directory to `admin-site`, add `CUSTOMER_SITE_URL=https://<customer-domain>`, and attach the private admin domain. This uses the same admin layout as the previous version.
3. Redeploy both projects after changing environment variables. The customer site polls the read-only endpoint every 2.5 seconds and also refreshes when the tab receives focus.

Vercel's filesystem is not a database. `DATABASE_URL` is therefore required for the customer project in production. Without it, local development uses `data/aed-account.json` only as a development fallback. The admin project only needs `CUSTOMER_SITE_URL`; it writes through the customer project's API to the same database.

Local checks:

```text
pnpm install
pnpm dev
```

- Customer: `http://localhost:3000/`
- Admin (previous-version layout): `http://localhost:3001/`

The admin page has no login layer because this project was requested without authentication. Protect the admin Vercel domain with Vercel access controls or a private domain before using it publicly.
