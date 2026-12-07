// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import worker, { type Env } from "./index.ts";

const INDEX_HTML = "<!doctype html><div id=root></div>";

function makeEnv() {
  const fetch = vi.fn(async (req: Request) => {
    const { pathname } = new URL(req.url);
    if (pathname === "/") {
      return new Response(INDEX_HTML, { headers: { "Content-Type": "text/html" } });
    }
    return new Response("not found", { status: 404 });
  });
  return { env: { ASSETS: { fetch } } satisfies Env, fetch };
}

async function get(path: string, init?: RequestInit) {
  const { env, fetch } = makeEnv();
  const res = await worker.fetch(new Request(`https://housesofheaven.com${path}`, init), env);
  return { res, fetch };
}

describe("SPA routes", () => {
  it.each(["/live", "/music", "/video", "/contact"])("serves %s with a 200", async (path) => {
    const { res } = await get(path);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe(INDEX_HTML);
    expect(res.headers.get("Content-Type")).toContain("text/html");
  });

  it("accepts a trailing slash", async () => {
    const { res } = await get("/live/");
    expect(res.status).toBe(200);
  });

  it("serves the app shell for HEAD requests too", async () => {
    const { res } = await get("/music", { method: "HEAD" });
    expect(res.status).toBe(200);
  });
});

describe("unknown paths", () => {
  it("renders the app's not-found page with a real 404 status", async () => {
    const { res } = await get("/no-such-page");
    expect(res.status).toBe(404);
    expect(await res.text()).toBe(INDEX_HTML);
  });

  it("doesn't treat a route prefix as a match", async () => {
    const { res } = await get("/live-shows");
    expect(res.status).toBe(404);
  });

  it("returns a bare 404 for missing files rather than the app", async () => {
    const { res } = await get("/assets/missing.js");
    expect(res.status).toBe(404);
    expect(await res.text()).not.toBe(INDEX_HTML);
  });
});
