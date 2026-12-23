# Project Handoff: Johnson Gadgets and Accessories

Updated 2026-10-27. This document describes the overall project for the next developer or AI assistant. Do not add passwords, hashes, API keys, or other secrets here.

## Project Overview

- Stack: Vite, React 18, TypeScript, React Router, Tailwind, shadcn/Radix UI, lucide-react, Recharts, and a small Node HTTP API.
- Brand: Johnson Gadgets and Accessories, Lagos, Nigeria. Public contact is `+234 810 401 5339` / WhatsApp and `Johnsongadgetsandaccessories@gmail.com`.
- Theme: white/navy foundation, brand red for primary actions/prices, blue for supporting controls; Oswald headings, Playfair Display accent, Poppins body.
- Logo: `public/favicon.ico` is square artwork up to 256px. Header and Footer preserve it as a square mark beside a typeset wordmark rather than stretching it.
- Routes: `/`, `/shop`, `/product/:id`, `/cart`, `/checkout`, `/wishlist`, `/compare`, `/blog`, `/about`, `/contact`, `/admin`, and Not Found.

## Route Status

| Route | Current behavior/status |
| --- | --- |
| `/` | Hero, service highlights, standalone Solar Products section, dynamic category tiles, featured products, deals, testimonials and newsletter placeholder. |
| `/shop` | Product search/filter/sort; categories are derived from the shared catalog, including admin-created categories. |
| `/product/:id` | Product detail/specifications, stock, add-to-cart, buy-now, wishlist, compare and related/recently-viewed products. |
| `/cart` | Quantity management, remove items, shipping calculation and checkout link. Cart is browser-local. |
| `/checkout` | WhatsApp order workflow; saves a pending request when the customer confirms they sent the message. |
| `/wishlist`, `/compare` | Browser-local saved products and comparison; existing cart actions preserved. |
| `/blog` | Journal articles, category filter, article dialog. Articles can be edited in Admin. |
| `/about`, `/contact` | Dedicated brand/contact pages. Contact supports `tel:`, `mailto:` and WhatsApp; enquiry form opens a prefilled WhatsApp message. |
| `/admin` | Login-gated dashboard for products, site content/blog posts and order status/metrics. Public Footer link is intentionally removed; admins use the direct route. |

## Data and Business Logic

- `src/data/products.ts` contains the starter catalog. `getCatalogCategories()` combines the fixed categories with categories present in the current product list and calculates counts.
- `src/contexts/SiteDataContext.tsx` fetches public products/site content and sends authenticated saves to the API. Admin product CRUD persists to ignored `server/products.json`; homepage/blog content persists to ignored `server/site-content.json`.
- The starter catalog has no solar product listings while supplier details remain unverified. The homepage displays enquiry links for panels, inverters and batteries; add products through Admin only after the owner confirms the models, prices, specifications, images, warranty and availability.
- Solar category products appear in the homepage Solar section, Shop filter, category tiles and Footer. If no Solar items exist, the homepage displays enquiry cards for panels/inverters/batteries that prefill the Contact form.
- `server/orders.json` stores order requests. Server prices are used when creating orders. Pending WhatsApp requests do not count as revenue. Admin may confirm paid with a payment reference, cancel pending orders or refund paid orders; refunded orders are excluded from revenue.
- Flutterwave create/verify endpoints still exist in `server/index.mjs`, but the current Checkout UI uses WhatsApp. Confirm intended payment provider before connecting a customer payment UI.
- Cart and wishlist state remain browser-local; orders/products/site content are local server files.

## Admin and Security

- Admin accounts are stored as salted password hashes in ignored `server/admin-users.json`; the local account username `storeadmin` exists. No password is recorded here.
- Create/reset/remove accounts in an interactive terminal from the project root:

```sh
npm run admin:user -- add storeadmin
npm run admin:user -- reset storeadmin
npm run admin:user -- remove storeadmin
```

- Passwords must be at least 12 characters; prompts are hidden. The final admin account cannot be removed.
- Admin API uses in-memory expiring sessions, HttpOnly/SameSite cookies, origin checks, active-account checks and login throttling. All admin accounts currently have the same permissions; there are no roles.
- API binds to `127.0.0.1`. Local JSON storage/auth is not a production multi-user setup. Never expose this development API directly to the public internet.

## Run and Verify

```sh
npm run dev
npx tsc --noEmit -p tsconfig.app.json
npm test
npm run test:server
npm run lint
npm run build
```

- `npm run dev` starts the API on port 8787 and Vite on port 81. It reuses an already-healthy API but exits if Vite port 81 is already occupied; check for an existing Vite process before retrying. Do not terminate an unidentified process (port 8080 may be EDB/Postgres-related).
- `npm start` starts only the API; production frontend serving/proxy is not configured.
- Latest checks: TypeScript passed; frontend tests passed (4); server-auth tests passed (2); production build passed. Lint has 0 errors and 12 Fast Refresh warnings. Build reports stale Browserslist data and a JS bundle above 500kB.
- Browser QA: all 11 routes were checked at 390px, 768px and 1365px with no horizontal overflow/broken images. Solar section and Solar shop route were separately checked at all three widths; sample product cards and Contact prefill work.

## Remaining Work (Priority Order)

1. Get verified solar inventory details from the owner before adding products through Admin; keep stock unavailable until availability is confirmed.
2. Verify all catalog prices, descriptions, images, warranty/shipping promises and business contact claims with the owner.
3. Decide whether checkout should remain WhatsApp/manual payment or connect the existing Flutterwave verification API. Test payment, order status and refunds end to end.
4. Implement a real subscription flow for the homepage newsletter; it currently only prevents form submission.
5. Before deployment, migrate products/orders/content/admin users from local JSON to persistent storage, use hosted/production-grade auth and role management, configure HTTPS/secrets/CSRF/origins, logging and backups.
6. Choose hosting/domain and configure production frontend/API serving and proxy. Keep API secrets out of the client.
7. Optionally address Fast Refresh warnings, Browserslist age and bundle size.

## Handoff Guidance

- Preserve existing routes, cart/checkout actions, admin server authorization and paid/refunded revenue rules.
- Admin product categories are free-text. Assign the exact category `Solar` for solar products; `getCatalogCategories()` propagates any new category through the storefront.
- Keep `server/admin-users.json`, `server/products.json`, `server/site-content.json`, `server/orders.json` and `.env` private/ignored. Do not overwrite local data without checking it first.
- `README.md` contains quick startup and admin-account instructions.