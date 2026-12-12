# routes

The Cloudflare Worker `also-here` (`cloudflare-worker.js`) serves `also.here` and `*.also.here`. It proxies each path prefix to the site that publishes it:

| Path | Served from |
|---|---|
| `/lax/` | `aviary.herebox.org` (only the dashboard files) |
| `/slnc/` | `here.github.io/lax-slnc-transpo` |
| `/polka/` | `here.github.io/polka-dots` (the `dots` repo) |
| everything else | `here.github.io/also.here` (this repo's `docs/`) |

Publishing to any of those sites updates also.here straight away; there's no Worker deploy. Redeploy only when a file in this folder changes.

## Add a route

Add an entry to `ROUTES` in `cloudflare-worker.js`, above the catch-all `""` entry:

```js
{ prefix: "/name", origin: "https://here.github.io", path: "/repo-name" },
```

`/name` redirects to `/name/`, and upstream redirects stay on also.here. Then deploy.

A zone route on `also.here` (Cloudflare dashboard, Workers Routes) overrides this Worker for its paths, so make sure no other Worker claims the prefix.

## Deploy

Use the `cf` CLI. Don't use `wrangler`. Run from this folder:

```
cd routes
npm ci
set -a; . ~/.config/cloudflare/cf.env; set +a
cf deploy --dry-run
cf deploy --message "<what changed>"
```

`npm ci` installs the Vite build that `cf deploy` uses. `cloudflare.config.ts` holds the Worker name, domain and routes; `cf` only finds it under that name.
