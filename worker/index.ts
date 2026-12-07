// Cloudflare serves any request that matches a file in dist/ directly, so
// this Worker only runs for paths that don't. It decides the status code
// the single-page app is served with: 200 for real routes, 404 for the
// rest, so search engines index the pages and drop the junk. (GitHub Pages
// could only do the opposite: every route except / came back as a 404.)

export interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

// Keep in step with the <Route>s in src/App.tsx and public/sitemap.xml.
const APP_ROUTES = new Set(["/live", "/music", "/video", "/contact"]);

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname.length > 1 ? url.pathname.replace(/\/$/, "") : url.pathname;

    // A missing file (a stale hashed asset, a typo'd image) gets a plain
    // 404, not the whole app.
    if (/\.[a-z0-9]+$/i.test(path)) {
      return new Response("Not found", { status: 404 });
    }

    const shell = await env.ASSETS.fetch(new Request(new URL("/", url), request));
    const status = APP_ROUTES.has(path) ? 200 : 404;
    return new Response(shell.body, { status, headers: shell.headers });
  },
};
