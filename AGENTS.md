# also.here

## How the site is served

- `docs/` is published by GitHub Pages (`main:/docs`) at `here.github.io/also.here`.
- The Cloudflare Worker `also-here` (`worker.js`) serves `also.here` and `*.also.here`. It proxies every path from GitHub Pages, except `/lax` (Aviary) and `/slnc` (lax-slnc-transpo).
- Publishing a page only needs a push to `main`. Redeploy the Worker only when `worker.js` or `cloudflare.config.ts` changes.

## Deploying the Worker

- Do not use `wrangler`. Use the `cf` CLI instead.
- Cloudflare credentials are in `~/.config/cloudflare/cf.env`. Load them into the environment before running `cf`, and never print or commit them:

  ```
  set -a; . ~/.config/cloudflare/cf.env; set +a
  cf deploy --dry-run
  cf deploy --message "<what changed>"
  ```

- Config is `cloudflare.config.ts`. `vite.config.js` builds the Worker with `@cloudflare/vite-plugin` and no client assets.
