import { Hono } from "hono";
import { getCookie, setCookie, deleteCookie } from "hono/cookie";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { getPublicProducts, resolveOrderItem } from "./server/catalog.mjs";

type Bindings = {
  DB: any;
  ASSETS: any;
  IMAGES?: any;
  PAYSTACK_SECRET_KEY?: string;
  PAYSTACK_CALLBACK_URL?: string;
};

const app = new Hono<{ Bindings: Bindings }>();
const sessions = new Map<string, { username: string; expiresAt: number }>();

function json(c: any, status: number, body: unknown) {
  return c.json(body, status);
}

function normalizeUsername(value: unknown) {
  return String(value || "").trim().toLowerCase();
}

async function verifyPassword(password: string, salt: string, passwordHash: string) {
  if (!salt || !passwordHash) return false;
  try {
    const expected = Buffer.from(passwordHash, "hex");
    const actual = scryptSync(password, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

async function getAdmin(c: any) {
  const token = getCookie(c, "jg_admin_session");
  if (!token) return null;
  const memory = sessions.get(token);
  if (memory) {
    if (memory.expiresAt > Date.now()) return memory.username;
    sessions.delete(token);
  }
  const row = await c.env.DB.prepare("SELECT username, expires_at FROM sessions WHERE token = ?").bind(token).first();
  if (!row || Number(row.expires_at) <= Date.now()) return null;
  return String(row.username);
}

async function requireAdmin(c: any) {
  const username = await getAdmin(c);
  if (!username) return null;
  const user = await c.env.DB.prepare("SELECT username FROM admin_users WHERE username = ?").bind(username).first();
  return user ? String(user.username) : null;
}

async function readProducts(c: any) {
  const result = await c.env.DB.prepare("SELECT data FROM products ORDER BY id").all();
  return (result.results || []).map((row: any) => JSON.parse(row.data));
}

async function readOrders(c: any) {
  const result = await c.env.DB.prepare("SELECT data FROM orders ORDER BY created_at DESC").all();
  return (result.results || []).map((row: any) => JSON.parse(row.data));
}

async function readSiteContent(c: any) {
  const row = await c.env.DB.prepare("SELECT data FROM site_content WHERE id = 1").first();
  return row ? JSON.parse(String(row.data)) : null;
}

function paystackCallbackUrl(c: any) {
  const configured = String(c.env.PAYSTACK_CALLBACK_URL || "").trim();
  if (configured) {
    const url = new URL(configured);
    if (!["http:", "https:"].includes(url.protocol)) throw new Error("Invalid Paystack callback URL");
    url.pathname = "/checkout";
    url.search = "";
    url.hash = "";
    return url.toString();
  }
  return `${new URL(c.req.url).origin}/checkout`;
}

async function hmacSha512Hex(secret: string, body: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-512" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(body));
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

app.get("/api/health", (c) => json(c, 200, { ok: true, paystackConfigured: Boolean(c.env.PAYSTACK_SECRET_KEY) }));

app.get("/api/products", async (c) => {
  const products = await readProducts(c);
  return json(c, 200, { products: getPublicProducts(products) });
});

app.get("/api/site-content", async (c) => json(c, 200, { content: await readSiteContent(c) }));

app.post("/api/admin/login", async (c) => {
  const body = await c.req.json();
  const username = normalizeUsername(body.username);
  const row = await c.env.DB.prepare("SELECT username,salt,password_hash FROM admin_users WHERE username = ?").bind(username).first();
  if (!row || !(await verifyPassword(String(body.password || ""), String(row.salt || ""), String(row.password_hash || "")))) {
    return json(c, 401, { error: "Invalid username or password" });
  }
  const token = randomBytes(32).toString("hex");
  const expiresAt = Date.now() + 8 * 60 * 60 * 1000;
  await c.env.DB.prepare("INSERT OR REPLACE INTO sessions (token,username,expires_at) VALUES (?,?,?)").bind(token, username, expiresAt).run();
  sessions.set(token, { username, expiresAt });
  setCookie(c, "jg_admin_session", token, { httpOnly: true, secure: true, sameSite: "Lax", path: "/", maxAge: 28800 });
  return json(c, 200, { username });
});

app.get("/api/admin/session", async (c) => {
  const username = await getAdmin(c);
  return json(c, 200, { authenticated: Boolean(username), username });
});

app.post("/api/admin/logout", async (c) => {
  const token = getCookie(c, "jg_admin_session");
  if (token) {
    await c.env.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
    sessions.delete(token);
  }
  deleteCookie(c, "jg_admin_session", { path: "/", httpOnly: true, secure: true });
  return json(c, 200, { ok: true });
});

app.get("/api/admin/products", async (c) => {
  if (!(await requireAdmin(c))) return json(c, 401, { error: "Admin sign-in required" });
  return json(c, 200, { products: await readProducts(c) });
});

app.put("/api/admin/products", async (c) => {
  if (!(await requireAdmin(c))) return json(c, 401, { error: "Admin sign-in required" });
  const body = await c.req.json();
  if (!Array.isArray(body.products)) return json(c, 400, { error: "Products must be an array" });
  await c.env.DB.prepare("DELETE FROM products").run();
  const now = new Date().toISOString();
  for (const product of body.products) {
    await c.env.DB.prepare("INSERT INTO products (id,data,updated_at) VALUES (?,?,?)").bind(String(product.id), JSON.stringify(product), now).run();
  }
  return json(c, 200, { ok: true });
});

app.get("/api/admin/site-content", async (c) => {
  if (!(await requireAdmin(c))) return json(c, 401, { error: "Admin sign-in required" });
  return json(c, 200, { content: await readSiteContent(c) });
});

app.put("/api/admin/site-content", async (c) => {
  if (!(await requireAdmin(c))) return json(c, 401, { error: "Admin sign-in required" });
  const body = await c.req.json();
  if (!body.content || typeof body.content !== "object") return json(c, 400, { error: "Site content must be an object" });
  await c.env.DB.prepare("INSERT OR REPLACE INTO site_content (id,data,updated_at) VALUES (1,?,?)").bind(JSON.stringify(body.content), new Date().toISOString()).run();
  return json(c, 200, { ok: true });
});

app.get("/api/admin/orders", async (c) => {
  if (!(await requireAdmin(c))) return json(c, 401, { error: "Admin sign-in required" });
  return json(c, 200, { orders: await readOrders(c) });
});

app.patch("/api/admin/orders/:txRef/status", async (c) => {
  if (!(await requireAdmin(c))) return json(c, 401, { error: "Admin sign-in required" });
  const txRef = c.req.param("txRef");
  const row = await c.env.DB.prepare("SELECT data,status FROM orders WHERE tx_ref = ?").bind(txRef).first();
  if (!row) return json(c, 404, { error: "Order was not found" });
  const body = await c.req.json();
  const order = JSON.parse(String(row.data));
  if (!["paid", "refunded", "cancelled"].includes(body.status)) return json(c, 400, { error: "Invalid order status" });
  order.status = body.status;
  order.updatedAt = new Date().toISOString();
  await c.env.DB.prepare("UPDATE orders SET data=?,status=?,updated_at=? WHERE tx_ref=?").bind(JSON.stringify(order), body.status, order.updatedAt, txRef).run();
  return json(c, 200, { order });
});

app.post("/api/admin/product-images", async (c) => {
  if (!(await requireAdmin(c))) return json(c, 401, { error: "Admin sign-in required" });
  if (!c.env.IMAGES) return json(c, 503, { error: "Cloudflare R2 is not enabled yet" });
  const contentType = String(c.req.header("content-type") || "").split(";")[0].trim().toLowerCase();
  if (!["image/webp", "image/jpeg", "image/png"].includes(contentType)) return json(c, 415, { error: "Choose a WebP, JPEG, or PNG image" });
  const bytes = await c.req.arrayBuffer();
  if (bytes.byteLength > 5 * 1024 * 1024) return json(c, 413, { error: "Image must be 5 MB or smaller" });
  const extension = contentType === "image/webp" ? "webp" : contentType === "image/png" ? "png" : "jpg";
  const key = `product-images/${crypto.randomUUID()}.${extension}`;
  await c.env.IMAGES.put(key, bytes, { httpMetadata: { contentType } });
  return json(c, 201, { imagePath: `/api/product-images/${key.split("/").pop()}` });
});

app.delete("/api/admin/product-images/:file", async (c) => {
  if (!(await requireAdmin(c))) return json(c, 401, { error: "Admin sign-in required" });
  if (!c.env.IMAGES) return json(c, 503, { error: "Cloudflare R2 is not enabled yet" });

  const file = c.req.param("file");
  if (!/^([a-f0-9-]{36}\.(?:webp|jpg|png))$/.test(file)) {
    return json(c, 400, { error: "Invalid product image filename" });
  }

  const key = `product-images/${file}`;
  const object = await c.env.IMAGES.head(key);
  if (!object) return json(c, 404, { error: "Image was not found" });
  await c.env.IMAGES.delete(key);
  return json(c, 200, { ok: true });
});

app.get("/api/product-images/:file", async (c) => {
  if (!c.env.IMAGES) return c.notFound();
  const file = c.req.param("file");
  if (!/^([a-f0-9-]{36}\.(?:webp|jpg|png))$/.test(file)) return c.notFound();

  const key = `product-images/${file}`;
  const object = await c.env.IMAGES.get(key);
  if (!object) return c.notFound();
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("cache-control", "public, max-age=31536000, immutable");
  headers.set("x-content-type-options", "nosniff");
  return new Response(object.body, { headers });
});

app.post("/api/orders", async (c) => {
  const body = await c.req.json();
  const customer = body.customer || {};
  const items = await prepareItems(c, body.items);
  const amount = items.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0);
  if (!customer.name || !customer.email || !customer.phone || !items.length || amount <= 0) {
    return json(c, 400, { error: "Valid customer details and order items are required" });
  }
  const txRef = `JG-${Date.now()}-${randomBytes(6).toString("hex")}`;
  const order = { txRef, status: "pending", provider: "local", amount, currency: "NGN", customer, shippingAddress: body.shippingAddress || "", items, createdAt: new Date().toISOString() };
  await c.env.DB.prepare("INSERT INTO orders (tx_ref,data,status,created_at) VALUES (?,?,?,?)").bind(txRef, JSON.stringify(order), "pending", order.createdAt).run();
  return json(c, 201, { order });
});

async function prepareItems(c: any, items: any[]) {
  const products = getPublicProducts(await readProducts(c));
  const catalog = new Map(products.map((product: any) => [String(product.id), product]));
  return (Array.isArray(items) ? items : []).map((item: any) => resolveOrderItem(catalog.get(String(item.id)), item)).filter(Boolean);
}

app.post("/api/paystack/initialize", async (c) => {
  const secret = String(c.env.PAYSTACK_SECRET_KEY || "").trim();
  if (!secret) return json(c, 503, { error: "Paystack is not configured" });
  const body = await c.req.json();
  const customer = body.customer || {};
  const items = await prepareItems(c, body.items);
  const amount = items.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0);
  const email = String(customer.email || "").trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !customer.name || !customer.phone || !items.length || amount <= 0) {
    return json(c, 400, { error: "Valid customer details and order items are required" });
  }
  const txRef = `JG-PS-${Date.now()}-${randomBytes(8).toString("hex")}`;
  const order = { txRef, status: "pending", provider: "paystack", amount, currency: "NGN", customer: { name: String(customer.name).trim(), email, phone: String(customer.phone).trim() }, shippingAddress: body.shippingAddress || "", items, createdAt: new Date().toISOString() };
  await c.env.DB.prepare("INSERT INTO orders (tx_ref,data,status,created_at) VALUES (?,?,?,?)").bind(txRef, JSON.stringify(order), "pending", order.createdAt).run();
  const callback = paystackCallbackUrl(c);
  const response = await fetch("https://api.paystack.co/transaction/initialize", { method: "POST", headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" }, body: JSON.stringify({ email, amount: amount * 100, currency: "NGN", reference: txRef, callback_url: callback }) });
  const result = await response.json();
  if (!response.ok || result.status !== true || !result.data?.authorization_url) return json(c, 502, { error: result.message || "Could not initialize Paystack checkout" });
  return json(c, 200, { txRef, amount, currency: "NGN", authorizationUrl: result.data.authorization_url });
});

app.post("/api/paystack/verify", async (c) => {
  const secret = String(c.env.PAYSTACK_SECRET_KEY || "").trim();
  if (!secret) return json(c, 503, { error: "Paystack is not configured" });
  const body = await c.req.json();
  const reference = String(body.reference || "").trim();
  const row = await c.env.DB.prepare("SELECT data,status FROM orders WHERE tx_ref = ?").bind(reference).first();
  if (!row) return json(c, 404, { error: "Paystack order reference was not found" });
  const order = JSON.parse(String(row.data));
  const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, { headers: { Authorization: `Bearer ${secret}` } });
  const result = await response.json();
  if (!response.ok || result.status !== true || !result.data) return json(c, 502, { error: result.message || "Could not verify Paystack payment" });
  const transaction = result.data;
  if (transaction.status !== "success" || transaction.reference !== reference || String(transaction.currency).toUpperCase() !== "NGN" || Number(transaction.amount) !== order.amount * 100) {
    return json(c, 400, { error: "Payment details did not match the pending order" });
  }
  order.status = "paid";
  order.paidAt = new Date().toISOString();
  order.paymentReference = reference;
  order.transactionId = String(transaction.id || "");
  await c.env.DB.prepare("UPDATE orders SET data=?,status=?,updated_at=? WHERE tx_ref=?").bind(JSON.stringify(order), "paid", order.paidAt, reference).run();
  return json(c, 200, { status: "paid", order });
});

app.post("/api/paystack/webhook", async (c) => {
  const secret = String(c.env.PAYSTACK_SECRET_KEY || "").trim();
  if (!secret) return json(c, 503, { error: "Paystack is not configured" });
  const raw = await c.req.text();
  const signature = c.req.header("x-paystack-signature") || "";
  const expected = await hmacSha512Hex(secret, raw);
  if (!/^[a-f0-9]{128}$/i.test(signature) || signature !== expected) return json(c, 401, { error: "Invalid Paystack webhook signature" });
  let event: any;
  try { event = JSON.parse(raw); } catch { return json(c, 400, { error: "Invalid webhook payload" }); }
  if (event.event !== "charge.success") return json(c, 200, { received: true });
  const reference = String(event.data?.reference || "");
  const row = await c.env.DB.prepare("SELECT data,status FROM orders WHERE tx_ref = ?").bind(reference).first();
  if (!row) return json(c, 404, { error: "Paystack order reference was not found" });
  const order = JSON.parse(String(row.data));
  if (order.status === "paid") return json(c, 200, { received: true, status: "paid" });
  if (event.data?.status !== "success" || Number(event.data?.amount) !== order.amount * 100 || String(event.data?.currency).toUpperCase() !== "NGN") {
    return json(c, 400, { error: "Payment details did not match the pending order" });
  }
  order.status = "paid";
  order.paidAt = new Date().toISOString();
  order.paymentReference = reference;
  order.transactionId = String(event.data?.id || "");
  await c.env.DB.prepare("UPDATE orders SET data=?,status=?,updated_at=? WHERE tx_ref=?").bind(JSON.stringify(order), "paid", order.paidAt, reference).run();
  return json(c, 200, { received: true, status: "paid" });
});

app.all("*", async (c) => {
  const path = new URL(c.req.url).pathname;
  if (path.startsWith("/api/")) return json(c, 404, { error: "Not found" });
  if (c.env.ASSETS) return c.env.ASSETS.fetch(c.req.raw);
  return c.text("Not found", 404);
});

export default app;
