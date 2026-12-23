# pick-a-present

A gift gacha. Each one-time invite opens one of five presents: 300, 300, 300, 500 or 1000 pesos.

## Deploy

1. In the Cloudflare dashboard, create a Worker by importing this repository. Name it `pick-a-present`, leave the build command empty and use `npx wrangler deploy` as the deploy command. The database is created on the first deploy.
2. In the Worker's settings, add a **secret** named `HOST_KEY` with at least 12 characters. This is the host password. Never commit it.
3. Open the site with `/#host` at the end to sign in and create invites.

## Change the prizes

Edit `PRIZES` at the top of `src/worker.js`. Keep exactly five amounts. For practice runs to match, also change `PRIZES` inside `PAGE` in the same file.

## Run it locally

Put `HOST_KEY=some-long-password` in a file named `.dev.vars`, then run `npm install` and `npm run dev`.

## Take it down

Delete the Worker and its D1 database in Cloudflare.
