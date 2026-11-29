# Emporly Next.js Starter

A complete Next.js App Router online store powered by `@emporly/emporly-js`, Tailwind CSS v4, and TypeScript.

## Features

- Full catalog: home rails, faceted shop filtering (`brand`, `attr[]`, price, sort), categories, collections, products (variants, reviews, Q&A, related), services & subscription plans, blog + comments, CMS pages, and policies.
- Security-first architecture: `EMPORLY_PRIVATE_TOKEN` stays strictly on the Next.js server with `shopperIp` forwarding and per-request `httpOnly`, `SameSite=Lax`, `Secure` cookies for customer sessions and carts (`no global shared state`).
- Embedded frames: `AccountFrame` (`/login`, `/register`), `CheckoutFrame` (`/checkout`), and password-confirmed shopper `ActionFrame` (`/account/orders/[number]`, `/account/subscriptions/[id]`, `/account/settings`) mounted securely via `NEXT_PUBLIC_EMPORLY_TOKEN`.
- Account portal: orders, saved addresses, subscriptions, notifications, support tickets (with multipart file uploads), live store messages (`@emporly/emporly-js` `subscribeChannel`), floating store chat widget, and SSE Shopping Assistant drawer.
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

3. Run the development server:

```bash
npm run dev
```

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
