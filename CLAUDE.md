# ClearBloom Aquatics

Standalone ClearBloom Aquatics site. This is a separate business from Premium TechNoir and is intended to be served later at `clearbloom.premiumtechnoir.org`. This draft does not deploy, create Cloudflare routes, or change DNS.

## Stack

- Next.js 16 App Router, React 19, TypeScript (strict)
- Tailwind CSS plus ClearBloom CSS
- Poppins and Playfair Display via `next/font`
- Cloudflare Workers via OpenNext (`@opennextjs/cloudflare`)
- Admin and customer sessions signed with `SESSION_SECRET`
- Persistence: Upstash Redis when configured, Cloudflare D1 helpers on the Worker path, in-memory fallback in local `next dev` only
- Payments: Stripe, PayPal, Paysafe — existing safety gates stay in place

## Run, build, test

```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck    # or npx tsc --noEmit
npm run lint
npm test
npm run build
```

`/` is the ClearBloom landing page.

## Folder layout

- `src/app/(site)/` — landing, store, product, search, cart, checkout, login, register, account
- `src/app/admin/` — owner admin login, dashboard, products, orders, shipping
- `src/app/api/` — checkout, admin, customer, and delivery APIs
- `src/components/clearbloom/` — ClearBloom UI and aquatic motion
- `src/lib/clearbloom/` — sample catalog, ZIP allow-list, fulfillment rules, dashboard data
- `src/lib/cart/CartContext.tsx` — cart, `cb_cart` storage key
- `src/lib/chat/orders.ts` — orders
- `tests/` — Node test runner
- `public/clearbloom/` — owner photos and the processed hero loop

## Design tokens

Scoped under `.cb-root` and `.cb-admin-shell`.

- Background: `#F3FBF4`
- Elevated: `#E7F6EC`
- Surface: `#FFFFFF`
- Text: `#123226`
- Muted: `#2F5A45`
- Accent / leaf: `#1F7A4D`
- Aqua-green: `#2F9D86`
- Deep water: `#0F3D2C`
- Accent ink: `#F4FFF8`
- Warning: `#7A4D00`
- Danger: `#9B2C2C`

Fonts: Poppins for body text, Playfair Display for display headings.

The landing page is a five-section scroll story: Surface, Shallow, Ecosystem, Deep Water, Discovery. The underwater loop plays only as the muted hero background, matching the old ClearBloom storefront. A poster still is used for reduced motion and blocked autoplay. The loop is not product footage. Store, cart, and checkout keep the original light green ClearBloom pages. Motion is transform/opacity only and fully disabled under `prefers-reduced-motion`.

## Delivery ZIP config

Local delivery is limited to South Florida ZIPs in Miami-Dade, Broward, and Palm Beach.

- Built-in default list: `src/lib/clearbloom/deliveryZips.ts`
- Override with env var `CLEARBLOOM_LOCAL_DELIVERY_ZIPS` as a comma-separated list of 5-digit ZIPs
- Public read/validate endpoints: `GET` and `POST /api/clearbloom/delivery`
- Checkout and purchase-request routes re-validate the ZIP on the server

Live fish that ship must use `shippingOption: 'live-overnight'`. Local delivery does not require that option.

Local delivery uses a $10.00 base fee, matching the published Uber Direct starting charge for 0–5 routed miles. Override with `CLEARBLOOM_LOCAL_DELIVERY_FEE`. Longer courier trips may cost more and are confirmed before fulfillment. Shipping cost is still quoted separately.

## Admin routes

All of these sit behind the admin session gate in `src/proxy.ts`.

- `/admin/login` — admin sign-in
- `/admin` — dashboard (KPIs, 7-day sales, recent orders, inventory alerts)
- `/admin/products` — product management
- `/admin/orders` — orders
- `/admin/shipping` — shipping and delivery dashboard

## Env var names only

Do not commit values.

- `SESSION_SECRET`
- `AUTH_SECRET`
- `NEXT_PUBLIC_SITE_URL`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD_HASH`
- `ADMIN_ROLE`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `STRIPE_LIVE_CHECKOUT_ENABLED`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `PAYPAL_CLIENT_ID`
- `PAYPAL_CLIENT_SECRET`
- `PAYPAL_ENV`
- `PAYPAL_WEBHOOK_ID`
- `NEXT_PUBLIC_PAYPAL_CLIENT_ID`
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `KV_REST_API_URL`
- `KV_REST_API_TOKEN`
- `CLEARBLOOM_LOCAL_DELIVERY_ZIPS`
- `CLEARBLOOM_LOCAL_DELIVERY_FEE`

Optional admin SMS PIN names, unused until configured: `ADMIN_PHONE_NUMBER`, `VONAGE_API_KEY`, `VONAGE_API_SECRET`, `VONAGE_BRAND_NAME`.

## Sample data and incomplete work

Still sample or incomplete:

- Catalog rows in `src/lib/clearbloom/catalog.ts` are SAMPLE placeholders with price `0`
- The male guppy listing uses the owner's real tank photo and still cannot be purchased
- Other listings have no product photo and stay labeled SAMPLE
- SAMPLE orders `CB-SAMPLE-1001` … `CB-SAMPLE-1004` exist so the owner dashboard is not empty; their prices are `0`
- SAMPLE listings cannot be purchased; checkout refuses them until real prices are added
- Dashboard revenue, orders, low stock, recent orders, top sellers, and customer growth come from app data
- Live chats, support tickets, and traffic sources show “Not connected yet”
- Direct card payment stays behind the existing inquiry-only / storage / key gates
- No analytics, trackers, or third-party runtime scripts
- Hosting config is ready for a later Worker deploy; do not deploy or change DNS from this draft
