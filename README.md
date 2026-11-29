# Emporly Next.js starter

A complete Next.js App Router online store built on `@emporly/emporly-js`, Tailwind CSS v4 and shadcn/ui. The design follows Emporly's own online store, and it is meant to be changed: treat it as a working base for your own website.

## What is in it

- Catalog: home page (store hero, categories, services, product rails), shop with category, brand, attribute, price, sale and rating filters, categories, collections, product pages with variants, reviews and questions, services with plans, blog, content pages and policies.
- Cart and checkout: mini cart, cart page with a shipping estimate, and Emporly's embedded checkout frame.
- Accounts: sign in and sign up in Emporly's account frame, orders with return and cancel requests, subscriptions (change plan, pay, pause, skip, cancel, invoices), store chat, notifications, addresses and settings. Anything that can cost or weaken the shopper runs in Emporly's shopper action frame, confirmed with their password.
- Store chat launcher and the shopping assistant (shown only when the store has the assistant turned on).
- SEO: metadata from the store's SEO settings, canonical links, JSON-LD (Organization, WebSite, Product, BreadcrumbList, Service, BlogPosting), `sitemap.xml` and `robots.txt`.

## Five minute setup

1. In your Emporly vendor panel, open Developer, Online Store API and create a website. Use a test store while you try the starter, so test orders never mix with real ones.
2. Under Website addresses, add `http://localhost:3000`. Copy the private token (`emp_sk_os_...`) and the publishable token (`emp_pk_...`).
3. Install and configure:

```bash
npm install
cp .env.example .env.local
```

4. Fill in `.env.local` (see the table below), then start it:

```bash
npm run dev
```

5. Open http://localhost:3000. Products, services and pages come from your store.

## Environment variables

| Variable                    | Required       | What it is                                                                                                                                                                                                                                             |
| --------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `EMPORLY_API_BASE`          | Yes            | The Emporly API host, for example `https://emporly.com` (or `http://localhost:8000` for a local Emporly). The starter adds `/api` itself.                                                                                                              |
| `EMPORLY_PRIVATE_TOKEN`     | Yes            | The private token (`emp_sk_os_...`). Server only: never give it a `NEXT_PUBLIC_` name.                                                                                                                                                                 |
| `NEXT_PUBLIC_EMPORLY_TOKEN` | Yes            | The publishable token (`emp_pk_...`), used by the sign-in, shopper action and checkout frames in the browser.                                                                                                                                          |
| `NEXT_PUBLIC_SITE_URL`      | In production  | Your website's public address, without a trailing slash. Canonical links, JSON-LD, the sitemap and robots.txt use it, and the build refuses to render them in production without it. Add the same address under Website addresses in the vendor panel. |
| `TRUSTED_PROXY_COUNT`       | No (default 1) | How many proxies in front of the website add themselves to `X-Forwarded-For`. The starter takes the shopper's IP from the right-most hop they did not add and sends it as `X-Shopper-IP`, so rate limits and fraud checks see the real shopper.        |
| `COOKIE_SECURE`             | No             | `true` forces the `Secure` flag on cookies when TLS ends before a proxy that does not send `X-Forwarded-Proto`.                                                                                                                                        |
| `EMPORLY_IMAGE_HOSTS`       | No             | Extra hosts (comma separated) that serve your store's images, for example a CDN in front of Emporly's media. The `EMPORLY_API_BASE` host is always allowed for `next/image`.                                                                           |

Live chat needs no extra variable: the Reverb key, host, port and scheme come from the API (`GET me/broadcasting/config`) through the starter's `/api/me/broadcasting` route, which also signs channel subscriptions. Chat pages subscribe only to the store inbox channels the API lists in `meta.live.inboxes`.

## Page links

Order emails and API answers link to pages on your website once you set Page links (Developer, Online Store API, your website). With the starter running at `{origin}` (the same address as `NEXT_PUBLIC_SITE_URL`), set them to:

| Page         | Link                                                  |
| ------------ | ----------------------------------------------------- |
| Product      | `{origin}/products/{handle}`                          |
| Collection   | `{origin}/collections/{handle}`                       |
| Category     | `{origin}/categories/{handle}`                        |
| Page         | `{origin}/pages/{slug}`                               |
| Blog post    | `{origin}/blog/{slug}`                                |
| Order        | `{origin}/orders/{number}/confirmation?token={token}` |
| Subscription | `{origin}/account/subscriptions/{id}`                 |

Replace `{origin}` with your address and keep the other placeholders: Emporly fills them in for each link.

## How requests and sessions work

- Every API call runs on the Next.js server with the private token and the shopper's IP address. The browser only talks to the starter's own `/api/*` routes and to Emporly's frames.
- The customer session tokens and the cart reference live in `httpOnly`, `Secure`, `SameSite=Lax` cookies, never in `localStorage`. `createCookieStorage()` in `src/lib/cookies.ts` is the starter's own helper, not part of `@emporly/emporly-js`.
- Sign-in, checkout and confirmed shopper actions happen inside Emporly's frames, mounted with the publishable token.

## Security

- `EMPORLY_PRIVATE_TOKEN` is read only in modules marked `server-only`. Pages fail with a clear error when `NEXT_PUBLIC_EMPORLY_TOKEN` is not a publishable key (`emp_pk_...`), because that value is sent to every browser.
- The shopper session and the cart (id and secret) live only in `httpOnly`, `SameSite=Lax` cookies. Browser code never sees the cart secret: `/api/checkout` opens checkout for the cart in the cookie and ignores ids in the request body.
- Tokens are refreshed in one place, `src/proxy.ts`, at most once per refresh token: the rotated cookie is written to the forwarded request and to the response. Server components and `generateMetadata` only read the session. The API revokes a whole sign-in when a refresh token is used twice, so when you run several Node processes behind a load balancer, use sticky sessions or one instance per shopper.
- Every route handler goes through `emporlyRoute` in `src/lib/route-handler.ts`. Handlers that change data check `Origin`/`Sec-Fetch-Site` and require `application/json` bodies; the order request upload (`POST /api/me/orders`, with photos) takes `multipart/form-data` and keeps the same origin check. `POST /api/auth/session` checks the posted tokens with `GET me` before it sets a cookie and answers with the customer from the API.
- A `401 customer_unauthenticated` from the API clears the session cookie and `cart_not_found` clears the cart cookie. Signing out clears both.
- `/api/checkout` and `/api/me/actions` open Emporly's checkout and shopper action frames with the private token and send `origin`, the origin of `NEXT_PUBLIC_SITE_URL`. Emporly accepts it only when it exactly matches one of the website's addresses in the vendor panel, so a page on another site cannot use your token to open a frame.
- `/login?redirect=` only accepts paths on this site.

## Changing the design

Pages live in `src/app`, store components in `src/components/store`, and the shadcn/ui primitives in `src/components/ui`. Colours, radius and fonts are tokens in `src/app/globals.css`; the store's brand colour from the API becomes `--brand` (and the primary colour) at runtime. Add more shadcn components with `npx shadcn@latest add <name>`.

## Deploy

The starter is a standard Next.js app and runs on any Node host (a VPS, a container, or a platform that runs `next start`).

1. Set the environment variables on the host. `NEXT_PUBLIC_SITE_URL` must be the live address, and `TRUSTED_PROXY_COUNT` the number of proxies in front of the app.
2. Build and start: `npm run build`, then `npm start`.
3. Add the live address under Website addresses in the vendor panel.
4. Update the Page links to the live address.

## Tests

- `npm test` runs the Vitest unit tests.
- `npm run test:e2e` runs the Playwright tests against a store. Playwright starts `npm run dev` itself (see `webServer` in `playwright.config.ts`); set `PLAYWRIGHT_BASE_URL` to test a server that is already running instead. The tests read `EMPORLY_PRIVATE_TOKEN` and `EMPORLY_API_BASE` from the environment and skip without them. They check that every page renders and that no page scrolls sideways at a 390 pixel wide viewport; set `PLAYWRIGHT_SESSION_COOKIE` to a signed-in `emporly_session` cookie value to check the account pages too. Run `npx playwright install chromium` once before the first run.

## Switching from the local SDK tarball to npm

While `@emporly/emporly-js` is tested from a local tarball, `package.json` points at it:

```json
"@emporly/emporly-js": "file:../emporly/packages/emporly-js/emporly-emporly-js-1.0.0.tgz"
```

Once it is published to npm, change that line to `"@emporly/emporly-js": "^1.0.0"` and run `npm install`.

## Scripts

- `npm run dev`: development server
- `npm run build`: production build
- `npm run start`: production server
- `npm run lint`: ESLint
- `npm run types:check`: TypeScript
- `npm run format:check`: Prettier
- `npm test`: Vitest
- `npm run test:e2e`: Playwright

## License

MIT
