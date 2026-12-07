# Houses of Heaven

Band website. Vite + React + TypeScript, deployed to GitHub Pages via
GitHub Actions, with Decap CMS for managing tour dates.

Live at [housesofheaven.com](https://housesofheaven.com).

## Stack

- **Vite + React + TypeScript** — static build, no server.
- **React Router** — `/`, `/live`, `/music`, `/video`, `/contact`.
- **Decap CMS** (`/admin`) — git-based CMS for the `shows` collection.
  Content is written to `content/shows/*.json`, which the app reads at
  build time via `import.meta.glob` (see [src/lib/shows.ts](src/lib/shows.ts)).
- **GitHub Actions** (`.github/workflows/deploy.yml`) — builds and deploys
  to GitHub Pages on every push to `main`, using `actions/deploy-pages`
  (not the `gh-pages` branch approach).
- **Cloudflare Worker** (`oauth-worker/`) — OAuth proxy for Decap's GitHub
  login. GitHub Pages can't hold a client secret, so this small Worker
  does the auth handshake instead.
- **Email signup** — client-side form posting directly to Kit (formerly
  ConvertKit)'s public "inline form" subscription endpoint (no API key —
  that endpoint is form-scoped and meant for exactly this). Provider
  logic is isolated in [src/lib/emailProvider.ts](src/lib/emailProvider.ts)
  so it can be swapped for another provider without touching the form.
  (Kit's account-wide v4 API is a separate thing that _does_ need an
  auth key and isn't used here — don't confuse the two.)

## Local development

```sh
npm install
npm run dev
```

## ⚠️ Setup still required before this is fully live

### 1. Deploy the OAuth worker

Decap's admin UI (`/admin`) won't be able to log in until this is deployed
and `public/admin/config.yml`'s `base_url` points at it.

```sh
cd oauth-worker
npm install
npx wrangler login

# Create a GitHub OAuth App at https://github.com/settings/developers:
#   Homepage URL:            https://housesofheaven.com
#   Authorization callback:  https://<your-worker-subdomain>.workers.dev/callback
# (update the callback URL if you deploy to a custom domain instead)

npx wrangler secret put GITHUB_CLIENT_ID
npx wrangler secret put GITHUB_CLIENT_SECRET
npm run deploy
```

Then update `public/admin/config.yml`:

```yaml
backend:
  base_url: https://<your-worker-subdomain>.workers.dev
```

### 2. Enable GitHub Pages (Actions source)

Repo Settings → Pages → Source → **GitHub Actions**.

### 3. Point the email form at your Kit form

`src/lib/emailProvider.ts`'s `FORM_ID` needs to match an actual "inline"
form in your Kit account (Landing Pages & Forms). No API key or secret
needed — this endpoint is public and form-scoped by design.

### 4. Give Decap write access

Anyone editing shows via `/admin` needs GitHub push access to this repo
(Decap commits directly via the GitHub API using their OAuth token).

## Adding/editing shows

Either edit JSON files directly in `content/shows/`, or use `/admin` once
the OAuth worker above is deployed. Each show is one file:

```json
{
  "date": "2026-09-12",
  "venue": "Bowery Ballroom",
  "city": "New York, NY",
  "ticketUrl": "https://example.com/tickets",
  "soldOut": false
}
```

## Hosting on Cloudflare

The site is moving from GitHub Pages to a Cloudflare Worker with static assets (`wrangler.jsonc`, `worker/index.ts`). The Worker serves the app with a 200 for real routes and a 404 for everything else; GitHub Pages returned 404 for every route except `/`, which kept them out of search results.

Local check against the real runtime: `npm run build && npx wrangler dev`.

Cutover steps:

1. Add the repo variable `CLOUDFLARE_ACCOUNT_ID` and secret `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit). `deploy-cloudflare.yml` then deploys on every push to main, after CI passes.
2. Check the site at `hoh-website.<account>.workers.dev`.
3. Add housesofheaven.com to Cloudflare and switch the nameservers at Network Solutions to the two Cloudflare gives you. Recreate any email (MX/TXT) records first.
4. Uncomment the `routes` block in `wrangler.jsonc` and deploy.
5. Delete `deploy.yml`, `public/CNAME` and the `spaFallback404` plugin in `vite.config.ts`, and turn off GitHub Pages in the repo settings.
