# pick-a-present

A gift gacha. Each one-time invite opens one of five presents: 300, 300, 300, 500 or 1000 pesos.

There are two versions:

- `index.html` and `invites.json`: the GitHub Pages site. No server. Each prize is drawn when the invite is made.
- `src/worker.js`: the Cloudflare version. Links lock across devices and the host sees who won.

## GitHub Pages

Settings > Pages > Deploy from a branch, then `master` and `/ (root)`. On GitHub Free the repository must be public.

Manage invites at `/admin.html`. It saves to this repository with a fine-grained GitHub token that you paste in once (this repository only, Contents: Read and write).

After opening a present, a guest sees a claim code. Entering it on the admin page reveals that prize. Until then the admin page keeps it hidden.

- `admin.json`: invites, names and prizes, encrypted with the admin password.
- `invites.json`: what guests' browsers read. Each prize can only be unlocked by its own link.
- `leaderboard.json`: first two letters of names and prizes of invites marked paid.

This repository is public, so keep the admin password long and random. There is no way to recover it.

A used link is remembered only in the browser that opened it. In another browser it opens again, with the same prize.

## Cloudflare

1. In the Cloudflare dashboard, create a Worker by importing this repository. Name it `pick-a-present`, leave the build command empty and use `npx wrangler deploy` as the deploy command. The database is created on the first deploy.
2. In the Worker's settings, add a **secret** named `HOST_KEY` with at least 12 characters. This is the admin password. Never commit it.
3. Open the site with `/#admin` at the end to create invites, see winners, reset the leaderboard and download everything as JSON.

### Change the prizes

Edit `PRIZES` at the top of `src/worker.js`. Keep exactly five amounts. For practice runs to match, also change `PRIZES` inside `PAGE` in the same file.

### Run it locally

Put `HOST_KEY=some-long-password` in a file named `.dev.vars`, then run `npm install` and `npm run dev`.

### Take it down

Delete the Worker and its D1 database in Cloudflare.
