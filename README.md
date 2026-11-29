# Emporly Next.js Starter

A complete Next.js App Router online store powered by `@emporly/emporly-js`, Tailwind CSS v4, and TypeScript.

## Features

- Full catalog: home rails, faceted shop filtering (`brand`, `attr[]`, price, sort), categories, collections, products (variants, reviews, Q&A, related), services & subscription plans, blog + comments, CMS pages, and policies.
- Security-first architecture: `EMPORLY_PRIVATE_TOKEN` stays strictly on the Next.js server with `shopperIp` forwarding and per-request `httpOnly`, `SameSite=Lax`, `Secure` cookies for customer sessions and carts (`no global shared state`).
- Embedded frames: `AccountFrame` (`/login`, `/register`), `CheckoutFrame` (`/checkout`), and password-confirmed shopper `ActionFrame` (`/account/orders/[number]`, `/account/subscriptions/[id]`, `/account/settings`) mounted securely via `NEXT_PUBLIC_EMPORLY_TOKEN`.
- Account portal: orders, saved addresses, subscriptions, notifications, live store messages (Reverb settings come from `GET me/broadcasting/config`; the page subscribes to the store inbox channels in `meta.live`), floating store chat widget, and SSE Shopping Assistant drawer.
- Locale-aware money formatting via `Intl.NumberFormat` using the API currency and shopper locale.
- Dynamic `generateMetadata`, `sitemap.xml`, and `robots.txt`.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables by copying `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Set:

- `EMPORLY_PRIVATE_TOKEN`: your private Online Store API token (`emp_sk_os_...`) - server-only.
- `NEXT_PUBLIC_EMPORLY_TOKEN`: your publishable Online Store API token (`emp_pk_...`) - browser frames only.
- `EMPORLY_API_BASE`: your Emporly host URL (for example `https://shop.example`).
- `NEXT_PUBLIC_SITE_URL`: the public origin of this site (for example `https://www.your-store.example`). Route handlers that change data only accept requests whose `Origin` is this value (or whose `Sec-Fetch-Site` is `same-origin`).
- `TRUSTED_PROXY_COUNT` (optional, default `1`): how many of your own proxies (load balancer, CDN, nginx) sit in front of Next.js. The shopper IP sent to the API as `X-Shopper-IP` is the entry that many hops from the right of `X-Forwarded-For`; entries further left come from the client and can be forged. Use `0` when nothing sits in front of Next.js.
- `COOKIE_SECURE` (optional): `true` forces the `Secure` flag on cookies when TLS ends before a proxy that does not send `X-Forwarded-Proto`.

Live chat needs no extra variable: the Reverb key, host, port and scheme are read from the API (`GET me/broadcasting/config`) through `/api/me/broadcasting`, which also signs channel subscriptions.

3. Run the development server:

```bash
npm run dev
```

## Security

- `EMPORLY_PRIVATE_TOKEN` is read only in modules marked `server-only`. Pages fail with a clear error when `NEXT_PUBLIC_EMPORLY_TOKEN` is not a publishable key (`emp_pk_...`), because that value is sent to every browser.
- The shopper session and the cart (id and secret) live only in `httpOnly`, `SameSite=Lax` cookies. Browser code never sees the cart secret: `/api/checkout` opens checkout for the cart in the cookie and ignores ids in the request body.
- Tokens are refreshed in one place, `src/proxy.ts`, at most once per refresh token: the rotated cookie is written to the forwarded request and to the response. Server components and `generateMetadata` only read the session. The API revokes a whole sign-in when a refresh token is used twice, so when you run several Node processes behind a load balancer, use sticky sessions or one instance per shopper.
- Every route handler that changes data checks `Origin`/`Sec-Fetch-Site` and requires `application/json` bodies (`src/lib/route-handler.ts`). `POST /api/auth/session` checks the posted tokens with `GET me` before it sets a cookie and answers with the customer from the API.
- A `401 customer_unauthenticated` from the API clears the session cookie and `cart_not_found` clears the cart cookie. Signing out clears both.
- `/login?redirect=` only accepts paths on this site.

## Switching from the local SDK tarball to npm

While `@emporly/emporly-js` is tested from the local tarball, `package.json` references:

```json
"@emporly/emporly-js": "file:../emporly/packages/emporly-js/emporly-emporly-js-1.0.0.tgz"
```

Once published to npm, change that single line to `"@emporly/emporly-js": "^1.0.0"` and run `npm install`.

## Scripts

- `npm run dev` - Start Next.js development server
- `npm run build` - Production build
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run types:check` - Run TypeScript strict typecheck
- `npm run format:check` - Run Prettier check
- `npm test` - Run Vitest unit tests
- `npm run test:e2e` - Run Playwright smoke tests (skips when sandbox env vars are unset)

## License

MIT
