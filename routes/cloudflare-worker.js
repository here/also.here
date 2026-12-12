// Cloudflare Worker "also-here": serves also.here and *.also.here by proxying
// each path prefix to the site that publishes it. To add a site, add a route.
//
//   prefix        path on also.here ("" matches everything not matched above)
//   origin, path  where that prefix is served from upstream
//   allow         optional: only these upstream paths are served, others 404
//   cacheControl  optional: replaces the upstream Cache-Control header
const ROUTES = [
  {
    prefix: "/lax",
    origin: "https://aviary.herebox.org",
    path: "",
    allow: /^\/(?:$|index\.html$|datapackage\.json$|(?:maps|data|corridors)(?:\/|$))/,
  },
  { prefix: "/slnc", origin: "https://here.github.io", path: "/lax-slnc-transpo" },
  {
    prefix: "/polka",
    origin: "https://here.github.io",
    path: "/polka-dots",
    // Short max-age so new deploys show quickly; no-transform stops Cloudflare
    // from injecting its analytics script.
    cacheControl: "public, max-age=60, no-transform",
  },
  // This repo's docs/ folder, published by GitHub Pages.
  { prefix: "", origin: "https://here.github.io", path: "/also.here" },
];

const FORWARDED_HEADERS = ["range", "if-range", "if-none-match", "if-modified-since"];

export default {
  async fetch(request) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
    }

    const url = new URL(request.url);
    const route = ROUTES.find(
      (r) => r.prefix === "" || url.pathname === r.prefix || url.pathname.startsWith(r.prefix + "/"),
    );

    // /polka -> /polka/, so relative links on the page resolve inside the prefix.
    if (route.prefix && url.pathname === route.prefix) {
      url.pathname += "/";
      return Response.redirect(url, 308);
    }

    const upstream = new URL(route.origin);
    upstream.pathname = route.path + url.pathname.slice(route.prefix.length);
    upstream.search = url.search;
    if (route.allow && !route.allow.test(upstream.pathname.slice(route.path.length))) {
      return new Response("Not found", { status: 404 });
    }

    const headers = new Headers();
    for (const name of FORWARDED_HEADERS) {
      if (request.headers.has(name)) headers.set(name, request.headers.get(name));
    }
    const response = await fetch(upstream, { method: request.method, headers, redirect: "manual" });

    const out = new Response(response.body, response);
    if (route.cacheControl) out.headers.set("Cache-Control", route.cacheControl);

    // Keep upstream redirects (e.g. /collector -> /collector/) on also.here.
    const location = response.headers.get("location");
    if (response.status >= 300 && response.status < 400 && location) {
      const target = new URL(location, upstream);
      if (target.origin === upstream.origin && target.pathname.startsWith(route.path + "/")) {
        url.pathname = route.prefix + target.pathname.slice(route.path.length);
        url.search = target.search;
        url.hash = target.hash;
        out.headers.set("location", url.href);
      }
    }
    return out;
  },
};
