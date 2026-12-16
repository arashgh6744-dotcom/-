# AROMIST — developer notes

Premium Persian (RTL) fragrance e-commerce store. Next.js 15 App Router + TypeScript +
Tailwind CSS v3 + Prisma/PostgreSQL.

## Run it

```bash
docker compose -f docker-compose.base44.yml up -d
```

Services:

| service   | role                                                                    |
| --------- | ----------------------------------------------------------------------- |
| `db`      | postgres:16, data in the `pgdata` volume                                |
| `migrate` | one-shot: `npm ci` → `prisma db push` → `prisma/seed.ts`, then exits     |
| `web`     | `npm ci` → `next dev` on 0.0.0.0:3000 (live reload, source bind-mounted) |

`web` waits for `migrate` to finish, so a fresh clone comes up seeded. The seed is
idempotent (upserts on slugs/SKUs), so re-running it is safe.

Typecheck (the host has no toolchain — run it in the container):

```bash
docker compose -f docker-compose.base44.yml exec -T web npx tsc --noEmit
```

## Seeded accounts

| role     | email             | password     |
| -------- | ----------------- | ------------ |
| admin    | admin@aromist.ir  | Aromist@1404 |
| customer | demo@aromist.ir   | Demo@1404    |

The demo customer owns one DELIVERED/PAID order, which is what makes the seeded
"verified purchase" reviews legitimate — do not fake that flag anywhere else.

## Non-obvious structure

- Route groups: `src/app/(shop)/*` carries the storefront chrome (header/footer/cart
  drawer). `magazine`, `discovery`, `product/[slug]` and `(info)` each have their own
  layout that re-adds the same chrome, and `admin` has a standalone shell. If you add a
  top-level route, give it a layout or it renders chrome-less.
- Root `src/app/layout.tsx` only sets `<html lang="fa" dir="rtl">` and the client
  `StoreProvider` (cart count, favorites, toasts, cart drawer state).
- Next 15: `params` / `searchParams` are Promises, `cookies()` is async.
- No React Server Actions — every mutation is a Route Handler under `src/app/api/*`.
- Shop filtering lives in `src/lib/shop-query.ts` (shared by `/shop`, `/category`,
  `/search`, `/offers`, `/brand/[slug]`). It sorts in memory because Prisma cannot
  order by a variant relation; fine at catalogue size, revisit if products grow large.
- Prices are always recomputed server-side in `src/app/api/orders/route.ts`; client
  prices are never trusted.

## Payments

`src/app/api/payments/{initiate,callback}` implement the Zarinpal REST v4 flow.
Nothing is marked paid until the gateway verify call returns 100/101 — there is no
simulated success path. Without `ZARINPAL_MERCHANT_ID` the checkout still records the
order as `PENDING_PAYMENT` and shows a Persian "gateway not configured" notice.

## Product imagery

Products are seeded with an empty `images[]`; `BottleArt` renders a deterministic SVG
bottle so grids stay perfectly aligned. Drop real photos into `public/images/products`
and put their paths in `Product.images` (admin → محصولات) to switch to photography.

## Sandbox / preview overrides

- `next.config.ts` adds `allowedDevOrigins` for `3000-${BASE44_PUBLIC_HOST_SUFFIX}`
  only when `BASE44_PREVIEW_MODE === "1"`; unset keeps framework defaults.
- `NODE_OPTIONS=--max-old-space-size=4096` on `web` stops `next dev` from restarting
  itself mid-session while it compiles ~50 routes.
- `AUTH_SECRET` comes from the platform secret store via `/run/base44/app.env`
  (loaded last, so dashboard values always win).

## Fonts

IRANYekan woff2 files live in `public/fonts` and are registered in
`src/app/globals.css` (weights 300/400-500/600-900). Do not add a font CDN.
