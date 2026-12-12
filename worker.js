const AVIARY_ORIGIN = "https://aviary.herebox.org";
const PAGES_ORIGIN = "https://here.github.io";
const SLNC_SOURCE_PATH = "/lax-slnc-transpo";
// Everything outside /lax and /slnc is proxied live from this repo's GitHub
// Pages site, so a push to main is all it takes to publish.
const SITE_SOURCE_PATH = "/also.here";
const AVIARY_ASSET = /^\/(?:$|index\.html$|datapackage\.json$|(?:maps|data|corridors)(?:\/|$))/;

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const prefix = url.pathname.split("/", 2)[1];
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
    }

    const isLax = prefix === "lax";
    const isSlnc = prefix === "slnc";
    const mountPath = isLax || isSlnc ? "/" + prefix : "";
    if (mountPath && url.pathname === mountPath) {
      url.pathname += "/";
      return Response.redirect(url, 308);
    }

    const sourcePath = isLax ? "" : isSlnc ? SLNC_SOURCE_PATH : SITE_SOURCE_PATH;
    const upstream = new URL(isLax ? AVIARY_ORIGIN : PAGES_ORIGIN);
    upstream.pathname = sourcePath + url.pathname.slice(mountPath.length);
    upstream.search = url.search;
    if (isLax && !AVIARY_ASSET.test(upstream.pathname)) {
      return new Response("Not found", { status: 404 });
    }

    const headers = new Headers();
    for (const name of ["range", "if-range", "if-none-match", "if-modified-since"]) {
      if (request.headers.has(name)) headers.set(name, request.headers.get(name));
    }
    const response = await fetch(upstream, { method: request.method, headers, redirect: "manual" });
    const location = response.headers.get("location");
    if (response.status >= 300 && response.status < 400 && location) {
      const target = new URL(location, upstream);
      if (target.origin === upstream.origin && target.pathname.startsWith(sourcePath + "/")) {
        url.pathname = mountPath + target.pathname.slice(sourcePath.length);
        url.search = target.search;
        url.hash = target.hash;
        const redirect = new Response(response.body, response);
        redirect.headers.set("location", url.href);
        return redirect;
      }
    }
    return response;
  },
};
