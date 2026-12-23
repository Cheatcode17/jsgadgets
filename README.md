
# Johnson Gadgets Hub

## Local Development

Install dependencies with `npm install`, then start the app and its API together:

```sh
npm run dev
```

Open the Vite URL shown in the terminal (configured for port 81). Keep the terminal running while you use the storefront or admin dashboard.

To share a temporary public URL through Cloudflare, install `cloudflared` and run:

```sh
npm run dev:tunnel
```

The Cloudflare URL appears in the terminal. Keep it running while the site is in use; press Ctrl+C to stop the app and tunnel. This uses a temporary Cloudflare Quick Tunnel, not a persistent production deployment. Anyone with the URL can reach the site, so use a strong admin password and do not expose real customer or payment data from a development setup.

## Local Admin Accounts

Create an admin account from the project directory:

```sh
npm run admin:user -- add storeadmin
```

The command prompts for a password without displaying it. Use at least 12 characters. Manage accounts with:

```sh
npm run admin:user -- reset storeadmin
npm run admin:user -- remove storeadmin
```

Account hashes are stored in the ignored local file `server/admin-users.json`. Product, site content, and order data are stored in ignored JSON files under `server/`. Keep these files private and backed up. The admin API is bound to the local machine; do not expose this development setup directly to the public internet.

Sign in at `/admin`. Product edits, homepage text, journal articles, and order status changes are stored on the server and shared by storefront visitors. Revenue includes only orders an admin has marked paid with a payment reference; refunded orders are excluded.

Run the frontend tests with `npm test` and the server tests with `npm run test:server`.

## Paystack Checkout

Add your Paystack test secret key as `PAYSTACK_SECRET_KEY` in the ignored local `.env` file. Never add a secret key to frontend variables or commit it. The checkout charges the product subtotal in NGN; delivery is confirmed separately. For local development, the checkout return URL is derived from the site origin. Set `PAYSTACK_CALLBACK_URL` when the deployed site needs a fixed callback URL. The server verifies each returned transaction with Paystack before marking an order as paid, and also accepts signed `charge.success` webhooks at `/api/paystack/webhook`. Configure that public URL in the Paystack dashboard for the deployment; webhook signatures are checked using the server secret key.

## iPhone Product Images (No Supabase)

The store starts with an empty product catalog. Add real products in Admin > Products; product photos can be uploaded directly in the product form. The iPhone model catalog is maintained in `src/data/phone-models.json`, and product assignments are saved with the existing JSON product catalog. This setup does not use Supabase, SQL migrations, or database RLS; admin-only photo uploads use the existing server-side admin session. The frontend has no product image URL field.

Add optional model images to `public/phone-images/` using the exact `.webp` filenames below. Images should show the phone front and back together, centred on a light background, with matching dimensions and no text or watermark. Until a model image is present, the storefront uses its placeholder.

Run `node scripts/propose-phone-model-backfill.mjs` to print exact-name phone model proposals and unmatched phone products. The script is read-only; it does not change product data. Pass a product JSON file path to inspect a different catalog.

From Admin > Products, upload or replace a photo while adding or editing any product. Uploads are limited to 5 MB and validated as WebP, JPEG, or PNG. Product photos are stored under `public/product-images/` and served through the API; back up this folder along with the JSON data files, and ensure the deployed API process can write to it and route `/api/product-images/*` requests. For iPhones, an uploaded product photo takes precedence over the model image, which remains the fallback if the uploaded photo is unavailable.

The admin product form can generate storage and colour combinations, grouped under one product in the admin catalogue. Each combination has its own price, stock, and photo. The storefront displays one product page with selectors; only priced, published combinations appear as options, and checkout validates the chosen combination's current price and stock.

