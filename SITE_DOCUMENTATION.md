# Johnson Gadgets and Accessories — Complete Project Documentation

**Updated:** 2026-12-26

## 1. Project Summary

Johnson Gadgets and Accessories is a React/Vite storefront for phones, laptops, tablets, smartwatches, gaming, audio, and accessories in Lagos, Nigeria.

The project now contains:

- A premium responsive React storefront.
- A customer cart, wishlist, comparison, checkout, product detail, blog, contact, and admin experience.
- A small local Node API for development.
- A Cloudflare full-Worker deployment with static assets, D1 persistent data, R2 image storage, and Paystack integration.
- Seed/migration tooling for moving the existing local JSON catalog to D1.

## 2. Public Information

- Business: Johnson Gadgets and Accessories
- Location: Lagos, Nigeria
- Public Worker URL: https://johnsongadgetsandaccessories.michelakerele.workers.dev
- Alternative full Worker URL: https://johnson-gadgets-hub.michelakerele.workers.dev
- Public email: Johnsongadgetsandaccessories@gmail.com
- Public phone/WhatsApp: +234 810 401 5339

Do not publish secrets, account password hashes, or private token values in documentation or source files.

## 3. Technology Stack

### Frontend

- React 18
- TypeScript
- Vite 6
- React Router 6
- Tailwind CSS
- shadcn/Radix UI primitives
- Lucide icons
- Recharts
- TanStack Query
- Sonner and custom toast UI

### Local API

- Node.js HTTP server
- Common server modules in `server/index.mjs`
- JSON-backed product, order, site-content, and admin state
- Local API port: `127.0.0.1:8787`
- Vite development port: `81`

### Cloudflare Production

- Cloudflare Worker
- D1 database: `johnson-gadgets-hub`
- D1 binding: `DB`
- R2 bucket: `johnson-gadgets-hub-images`
- R2 binding: `IMAGES`
- Static asset binding: `ASSETS`
- Worker entry: `worker.ts`
- Wrangler configuration: `wrangler.toml`
- Live Paystack secret is stored as a Cloudflare Worker secret.

## 4. Main Routes

| Route | Purpose |
| --- | --- |
| `/` | Homepage, hero, categories, featured products, deals, testimonials, newsletter |
| `/shop` | Catalog, search, categories, brands, sorting and filtering |
| `/product/:id` | Product details, variants, gallery, specifications, cart, wishlist and comparison |
| `/cart` | Cart quantities, line totals, shipping summary and checkout |
| `/checkout` | Shipping form, order review, Paystack checkout and WhatsApp alternative |
| `/wishlist` | Browser-local wishlist |
| `/compare` | Browser-local product comparison |
| `/blog` | Journal/article listing and article dialog |
| `/about` | Business/about page |
| `/contact` | Contact details and WhatsApp enquiry |
| `/admin` | Login-gated management dashboard |

## 5. Data Model

### Product

Key product fields:

- `id`
- `name`
- `brand`
- `category`
- `price`
- `originalPrice`
- `image`
- `images[]`
- `modelKey`
- `unitPhotoPath`
- `rating`
- `reviews`
- `specs`
- `description`
- `inStock`
- `badge`
- `isDraft`
- `variantGroupId`
- `variantBaseName`
- `variants[]`

Products are grouped for variants. Public API logic hides drafts and unpriced combinations, groups variants by `variantGroupId`, and returns one storefront listing with variant choices.

### Public Catalog Filtering

A product is omitted from public listings when:

- `isDraft` is true.
- Price is zero or not finite.
- A variant group has no priced, published variant.

The public API currently returns 63–71 storefront listings depending on the latest published variant and grouping state.

### Orders

Order fields include:

- Transaction/reference ID
- Status
- Provider
- Amount/currency
- Customer details
- Shipping address
- Items/variant choices
- Created/updated/payment timestamps
- Verification details

Supported operational statuses include pending, paid, refunded, cancelled, and verification_failed.

### Site Content

The admin content store controls:

- Business name/tagline
- Contact details
- Hero copy/image
- Primary/secondary buttons
- Flash-sale copy
- Newsletter copy
- About copy/images
- Blog posts
- SEO title/description

### Admin Accounts

Local/seeded admin accounts exist in D1 and the local ignored `server/admin-users.json` file.

- Passwords are not stored here or in Git.
- Password storage uses salted scrypt hashes.
- Sessions are server-side and expire after eight hours.
- No role system exists yet; all admin users have the same access.

## 6. Frontend Implementation

### Design System

- Colors: navy, white, red accent, blue supporting actions.
- Typography: Manrope for interface/body text and DM Serif Display for accent headings.
- Shared utilities: premium cards, page shell, section heading, kicker, skip link.
- Primary actions use consistent red/blue states.
- Focus rings, touch targets, mobile breakpoints, and reduced-motion behavior were added.

### Navigation

- Public routes use Navbar and Footer.
- `/admin` uses a separate shell and does not show the public Navbar/Footer.
- Mobile navigation closes on route change and Escape.
- Mobile navigation locks body scroll while open.
- Skip navigation is provided.

### Smart Search

- Searches product name, brand, category, description, specifications and variant options.
- Stores recent searches locally.
- Supports Enter, Arrow Up/Down, Escape and active-result semantics.
- Routes submitted searches to `/shop?query=...`.

### Shop

- URL parameters initialize category, brand and query state.
- Category and brand filters are button-based.
- Sorting is available through the shared Radix Select dropdown.
- The mobile filter drawer has backdrop, close controls and Escape support.
- Product grids adapt to 320px, 390px, tablet and desktop widths.

### Cart

- Quantity and remove actions are browser-local.
- Variant-specific cart lines use variant IDs.
- Cart totals and shipping are recalculated in the frontend.
- Free shipping threshold is defined in `src/lib/currency.ts`.

### Checkout

- Requires first name, last name, email, phone, street address, city and state.
- ZIP/postal code is supported.
- Email format is validated before Paystack.
- Uses the public subtotal for Paystack.
- Delivery fees are confirmed separately.
- Paystack and WhatsApp paths are both preserved.

### Product Detail

- Supports grouped storage/colour variants.
- Displays selected variant price and stock.
- Supports a main image plus thumbnail gallery where `images[]` exists.
- Falls back to `unitPhotoPath`, primary image, model image, then placeholder.

### Product Images

- iPhone model registry: `src/data/phone-models.json`
- Pexels candidates: `public/phone-images/pexels/`
- Attribution manifest: `public/phone-images/PEXELS-ATTRIBUTION.json`
- Exact Pexels matches remain limited to confirmed models.
- Unconfirmed models use `/placeholder.svg` rather than an unrelated stock image.
- `scripts/apply-pexels-phone-images.mjs` applies the fallback mapping.
- Multi-photo UI/data support was started, but full real multi-angle image management remains incomplete for every product.

## 7. Local Development

From the project root:

```sh
npm install
npm run dev
```

Expected local URLs:

- Frontend: http://localhost:81/
- API: http://127.0.0.1:8787/
- Admin: http://localhost:81/admin

Useful scripts:

```sh
npm run dev:web
npm run dev:api
npm run build
npm test
npm run test:server
npm run lint
npm run admin:user -- add <username>
npm run admin:user -- reset <username>
npm run admin:user -- remove <username>
```

## 8. Local Persistent Files

These local files are ignored by Git and must not be committed:

- `.env`
- `server/admin-users.json`
- `server/products.json`
- `server/orders.json`
- `server/site-content.json`
- `public/product-images/` uploads
- `server` runtime data

Do not place the live Paystack secret in source code or Git.

## 9. Cloudflare Full-Worker Architecture

The full Worker is deployed as:

- Worker name: `johnsongadgetsandaccessories`
- Public URL: https://johnsongadgetsandaccessories.michelakerele.workers.dev
- Entry: `worker.ts`
- Static assets: `dist/`
- D1 binding: `DB`
- R2 binding: `IMAGES`
- Asset binding: `ASSETS`
- Secret: `PAYSTACK_SECRET_KEY`
- Public variable: `PAYSTACK_CALLBACK_URL`

Deployment commands:

```sh
npm run build
npx wrangler deploy
```

Dry-run:

```sh
npx wrangler deploy --dry-run --outdir=.wrangler/full-worker
```

## 10. Cloudflare D1 Migration

Database:

- Name: `johnson-gadgets-hub`
- Database ID: `762c6429-9f8b-4a86-b317-21150bba399a`
- Region: WEUR

Migration files:

- `migrations/0001_init.sql`
- `migrations/0002_seed.sql`
- Seed generator: `scripts/export-cloudflare-seed.mjs`

D1 tables:

- `products`
- `orders`
- `admin_users`
- `sessions`
- `login_attempts`
- `site_content`

Migrated seed counts were:

- 158 products
- 3 orders
- 3 admin users
- 1 site-content record

## 11. Cloudflare R2

Bucket:

- `johnson-gadgets-hub-images`
- Binding: `IMAGES`

R2 is used for product image uploads through `/api/admin/product-images`.

Runtime behavior:

- JPEG, PNG and WebP uploads are accepted.
- Maximum upload size: 5 MB.
- Objects are stored under `product-images/`.
- Public image route: `/api/product-images/<filename>`.

Before relying on R2 uploads, verify a real browser upload, public image response, D1 image-path storage and redeployment persistence.

## 12. Paystack Live Configuration

The server supports live Paystack if `PAYSTACK_SECRET_KEY` starts with `sk_live_`.

Local `.env` fields:

- `PAYSTACK_SECRET_KEY`
- `PAYSTACK_CALLBACK_URL`

Configured callback target:

- `https://johnsongadgetsandaccessories.michelakerele.workers.dev/checkout`

Required webhook target:

- `https://johnsongadgetsandaccessories.michelakerele.workers.dev/api/paystack/webhook`

Payment flow:

1. Client submits customer data and cart variants.
2. Worker calculates the server-side product amount.
3. Worker creates a pending Paystack order in D1.
4. Paystack transaction is initialized using NGN in kobo.
5. Customer is redirected to Paystack.
6. Customer returns to `/checkout`.
7. Worker verifies the transaction with Paystack.
8. Worker marks the D1 order paid when currency, reference and amount match.
9. Paystack webhook also confirms `charge.success` using HMAC-SHA512 signature validation.

## 13. UI/UX Work Completed

- New premium Manrope/DM Serif typography system.
- Restrained navy/white/red/blue visual system.
- Improved heading hierarchy and natural title casing.
- Shared premium card/page/section/skip-link utilities.
- Public/admin shell separation.
- `/admin` no longer receives public Navbar/Footer.
- Navbar polished and mobile menu locks background scrolling.
- Navbar closes on route/Escape.
- SmartSearch supports combobox keyboard behavior.
- Shop has a mobile filter drawer and Radix sort dropdown.
- Product card title uses a 2-line clamp instead of inaccessible truncation.
- Legacy product images no longer silently convert to object-cover.
- Cart and checkout mobile layouts improved.
- Checkout fields now have visible labels, autocomplete and input modes.
- Checkout step indicator is visible on mobile and has `aria-current="step"`.
- Product detail has thumbnail/gallery support.
- Admin tabs have active and selected semantics.
- Local and live phone mapping was audited to prevent unrelated stock images.
- Responsive overflow checked at 320px and 390px.
- 28 frontend tests passed.

## 14. Testing Status

Frontend tests:

- 8 test files passed.
- 28 tests passed.

Server tests:

- Paystack/admin/catalog server suites passed earlier: 16 tests total.

Production build:

- Vite build passed.
- Worker dry-run confirmed D1, R2, assets and callback bindings.

Browser checks:

- Desktop homepage visual check completed.
- 390px and 320px homepage/Shop visual checks completed.
- No horizontal overflow found in those checks.
- Live `/api/health` confirmed Paystack configured.
- Public `/api/products` confirmed 63 then 71 listings after publishing iPhone 11/12/13 variants.

## 15. Work Currently in Git vs Pending

Current Git state before this handoff document should be rechecked immediately before any commit.

Recently completed and pushed:

- `ceada50`: Full Cloudflare Worker deployment.
- `3741264`: Paystack validation and callback fixes.
- `5cba868`: Correct phone image mappings.
- `ba165bd`: Search, gallery and image fallback work.
- `fa16463`: Premium responsive UI redesign.

Work performed after the UI commit that may still be local/uncommitted:

- Radix dropdown replacements for Shop, product variants and admin iPhone model selection.
- Added/adjusted `src/test/setup.ts` and phone image tests.
- Local catalog synchronization publishing 16 positive-price iPhone draft rows.
- Static `public/products.json` regenerated with 71 public listings.
- Public D1 rows publishing iPhone 11/12/13 variants.

Before the next release, run `git status` and commit any intended UI/dropdown/test changes separately.

## 16. Remaining Work

### Critical

1. Confirm Paystack Dashboard live callback URL.
2. Confirm Paystack Dashboard live webhook URL.
3. Make a real live-payment test with a small amount.
4. Confirm the D1 order becomes paid after callback/webhook.
5. Confirm refunds, cancellations and status transitions in Admin.
6. Test R2 image upload in the browser and confirm public image retrieval.
7. Add R2 public URL/caching policy if required.

### Product and Catalog

1. Enter or verify real prices for every remaining draft/zero-price product.
2. Publish remaining sellable inventory intentionally.
3. Replace generic/placeholder Pexels images with exact manufacturer or licensed product images.
4. Add multiple real front/back/side images for each device.
5. Verify product specifications, condition, storage, color, stock and warranty.
6. Remove duplicate or incorrect variants.
7. Decide whether all iPhone/Pixel/Samsung stock entries are genuinely available.

### UI/UX

1. Complete and visually test all Radix dropdowns after the latest build.
2. Complete admin multi-image upload UI and saving.
3. Improve small-screen cart row actions and sticky checkout totals.
4. Improve mobile Checkout review and payment button layout.
5. Convert remaining native selects to Radix or native accessible controls consistently.
6. Add route-specific loading states for all async pages.
7. Improve empty states for Cart, Wishlist, Compare, Blog and Admin.
8. Validate the homepage on all requested breakpoints from 320px to 1600px+.
9. Run a real keyboard-only navigation pass.
10. Run an accessibility audit for labels, contrast, ARIA, focus and dialog focus trap.

### Performance

1. Update Browserslist database.
2. Code-split large routes and charts.
3. Review the 920kB+ bundle warning and split vendor chunks.
4. Preload/optimize Google fonts or use self-hosted fonts.
5. Add dimensions and priority/loading rules to hero/editorial images.
6. Convert suitable images to WebP/AVIF.
7. Remove unused dependencies and assets.

### Cloudflare Operations

1. Confirm custom domain routing to the full Worker.
2. Confirm `/api/*`, `/admin`, SPA routes and static assets all work on the public domain.
3. Add DNS/custom-domain settings if not already active.
4. Back up D1 regularly.
5. Create R2 lifecycle/backup policy if needed.
6. Add production monitoring and error reporting.
7. Set Cloudflare Worker secrets through dashboard/Wrangler for all required integrations.
8. Confirm D1 and R2 bindings survive future deployments.

### Security

1. Rotate or remove any accidentally exposed credentials; secret values must remain outside Git.
2. Confirm all admin APIs verify session/cookies and origin in the production Worker.
3. Add stronger rate limiting for login and payment endpoints.
4. Add CSRF-safe patterns if cookies become cross-site.
5. Verify webhook signatures use the live Paystack secret.
6. Restrict image upload file type/content and size server-side.
7. Add audit logging for admin edits and order status changes.

### Newsletter

The newsletter form is currently client/local interaction only. Implement a real subscriber store or email integration.

### Checkout Providers

Paystack is active. Existing Flutterwave/Paga code remains in the Node server and may exist for future use, but the primary UI should keep a clear provider choice and avoid misleading demo behavior.

## 17. Quick Verification Checklist

- Live homepage loads.
- `/shop` loads 71 public listings or the latest published count.
- Search returns relevant products.
- Sort dropdown opens and changes order.
- Filter drawer opens/closes on 320px and 390px.
- Product detail variant dropdowns open and update price.
- Cart quantities update and persist locally.
- Admin login works on the public Worker.
- Published products appear in the public catalog.
- R2 image upload succeeds and image URL opens.
- Paystack live initialize succeeds.
- Paystack callback returns to `/checkout`.
- Paystack verify marks D1 order paid.
- Paystack webhook marks D1 order paid.
- D1 row counts are correct after edits.
- Git working tree is clean before deployment.

## 18. Key Files

- `src/App.tsx` — app shell and routes
- `src/index.css` — global design system
- `tailwind.config.ts` — Tailwind theme
- `src/components/Navbar.tsx` — public navigation
- `src/components/Footer.tsx` — public footer
- `src/components/SmartSearch.tsx` — search experience
- `src/components/ProductCard.tsx` — product card
- `src/pages/Shop.tsx` — catalog/filter/sort
- `src/pages/ProductDetail.tsx` — product detail/gallery/variants
- `src/pages/Cart.tsx` — cart
- `src/pages/Checkout.tsx` — checkout/Paystack
- `src/pages/AdminDashboard.tsx` — admin management
- `src/contexts/SiteDataContext.tsx` — frontend API/data state
- `src/data/products.ts` — product types/search/helpers
- `src/data/phone-models.json` — iPhone model registry
- `server/index.mjs` — local Node API
- `server/paystack.mjs` — Paystack helpers
- `worker.ts` — Cloudflare full Worker API
- `wrangler.toml` — Cloudflare bindings/configuration
- `migrations/0001_init.sql` — D1 schema
- `migrations/0002_seed.sql` — D1 seed data
- `scripts/export-cloudflare-seed.mjs` — seed generator
- `.env.example` — non-secret environment template
- `PROJECT_PROGRESS.md` — older local project history

## 19. Handoff Caution

The live Cloudflare environment is now the production source of truth for products, orders, site content and admin users. Local JSON files and D1 are separate stores until future synchronization/editing workflows are automated.

Before editing inventory, confirm whether changes should be applied:

- Locally to `server/products.json`
- Live to D1 through `/admin`
- Both via the migration/seed workflow

Do not reseed D1 by default; it can replace or conflict with live admin edits. Seed only on an intentionally provisioned database or as a deliberate migration.
