# also.here

## How the site is served

- `docs/` is published by GitHub Pages (`main:/docs`) at `here.github.io/also.here`.
- The Cloudflare Worker `also-here` in `routes/` serves `also.here` and `*.also.here`. It proxies each path prefix (`/lax`, `/slnc`, `/polka`, and everything else from `docs/`) to the site that publishes it. The table is in `routes/README.md`.
- Publishing a page only needs a push to `main`. Redeploy the Worker only when a file in `routes/` changes.

## Deploying the Worker

- Do not use `wrangler`. Use the `cf` CLI instead.
- Cloudflare credentials are in `~/.config/cloudflare/cf.env`. Never print or commit them.
- Deploy steps are in `routes/README.md`.
