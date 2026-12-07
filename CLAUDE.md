# housesofheaven.com

Band website for Houses of Heaven. See README.md for setup.

## Architecture
- Vite + React + TypeScript single-page app, routes in `src/App.tsx` (React Router).
- Served by the `hoh-website` Cloudflare Worker with static assets (`wrangler.jsonc`, `worker/index.ts`). The Worker answers the app's routes (`APP_ROUTES`) with 200 and everything else with 404, so search engines index real pages only. A new route must be added to both `src/App.tsx` and `APP_ROUTES`.
- housesofheaven.com and www are the Worker's custom domains. Their DNS records are managed by the Worker; don't add A/AAAA/CNAME records for either name by hand.
- `.github/workflows/deploy-cloudflare.yml` deploys on every push to `main`, after `ci.yml` (lint and tests) passes. Decap CMS commits straight to `main`, so that gate is what keeps a broken build off the site.
- Content lives in `content/` (`shows/`, `news/`), one JSON file per entry, read at build time with `import.meta.glob`. Decap (`/admin`, `public/admin/config.yml`) edits the same files through GitHub.
- `oauth-worker/` is Decap's GitHub login (a separate Worker with its own tests).
- Path aliases (`@components`, `@assets`, `@hooks`, `@lib`, `@pages`, `@types`, `@utils`) are in `vite.config.ts` and `tsconfig.app.json`.

## Conventions
- **One `<h1>` per page.** Home's is the splash logo; every other page's is its title (LIVE, MUSIC, ...). The nav logo is a link, not a heading. `src/App.test.tsx` checks every route.
- **Motion:** animations use `motion`. `App.tsx` wraps everything in `<MotionConfig reducedMotion="user">`, so movement is skipped for visitors who prefer reduced motion. New CSS animations need their own `prefers-reduced-motion` handling.
- **Form results are announced:** the signup form keeps an empty `role="status"` region on the page and moves focus to the success message. Keep that pattern for new forms.
- **Embeds:** YouTube uses `youtube-nocookie.com` and `loading="lazy"`.
- Images in news items sit beside their title, so they're decorative (`alt=""`).

## Checks
- `npm run lint`, `npm test` (also runs on commit via `.githooks/`), `npm run build`.
- `oauth-worker/`: `npm test` there.
