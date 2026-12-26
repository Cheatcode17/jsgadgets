import { createServer } from "node:http";
import { readFile, writeFile, mkdir, unlink } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { randomBytes, randomUUID } from "node:crypto";
import {
  createSessionStore,
  isTrustedAdminRequest,
  normalizeUsername,
  readAdminUsers,
  verifyAdminPassword,
} from "./admin-auth.mjs";
import {
  isPaystackTransactionVerified,
  initializePaystackTransaction,
  verifyPaystackTransaction,
  verifyPaystackWebhookSignature,
} from "./paystack.mjs";
import { getPublicProducts, resolveOrderItem } from "./catalog.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, "..");
const envPath = join(rootDir, ".env");
const ordersPath = join(__dirname, "orders.json");
const adminUsersPath = join(__dirname, "admin-users.json");
const productsPath = join(__dirname, "products.json");
const defaultCatalogPath = join(__dirname, "default-catalog.json");
const siteContentPath = join(__dirname, "site-content.json");
const phoneImagesPath = join(rootDir, "public", "phone-images");
const phoneUnitImagesPath = join(phoneImagesPath, "units");
const productImagesPath = join(rootDir, "public", "product-images");
const maxPhoneUnitImageBytes = 5 * 1024 * 1024;
const port = Number(process.env.PORT || 8787);
const flutterwaveVerifyUrl = "https://api.flutterwave.com/v3/transactions";
const sessionStore = createSessionStore();
const loginAttempts = new Map();
async function loadEnvFile() {
  if (!existsSync(envPath)) return;

  const env = await readFile(envPath, "utf8");
  for (const line of env.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const [key, ...valueParts] = trimmed.split("=");
    if (!process.env[key]) {
      process.env[key] = valueParts.join("=").trim();
    }
  }
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8").replace(/^\uFEFF/, "").trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error("Invalid JSON request body");
  }
}

async function readRawBody(req, maxBytes = 1024 * 1024) {
  const chunks = [];
  let totalBytes = 0;
  let oversized = false;
  for await (const chunk of req) {
    totalBytes += chunk.length;
    if (totalBytes > maxBytes) {
      oversized = true;
      continue;
    }
    chunks.push(chunk);
  }
  return oversized ? null : Buffer.concat(chunks, totalBytes);
}

async function loadOrders() {
  if (!existsSync(ordersPath)) return {};
  return JSON.parse(await readFile(ordersPath, "utf8"));
}

async function saveOrders(orders) {
  await mkdir(__dirname, { recursive: true });
  await writeFile(ordersPath, `${JSON.stringify(orders, null, 2)}\n`, { mode: 0o600 });
}

function json(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(payload));
}

async function readBinaryBody(req, maxBytes) {
  const declaredLength = Number(req.headers["content-length"] || 0);
  if (declaredLength > maxBytes) return null;

  const chunks = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    totalBytes += chunk.length;
    if (totalBytes > maxBytes) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, totalBytes);
}

function getImageFileType(buffer) {
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) return { extension: "webp", contentType: "image/webp" };
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { extension: "jpg", contentType: "image/jpeg" };
  }
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    return { extension: "png", contentType: "image/png" };
  }
  return null;
}

async function uploadImage(req, res, { directory, urlPrefix, responseKey, label }) {
  const session = await requireAdmin(req, res);
  if (!session) return;

  const contentType = String(req.headers["content-type"] || "").split(";")[0].trim().toLowerCase();
  if (!["image/webp", "image/jpeg", "image/png"].includes(contentType)) {
    return json(res, 415, { error: "Upload a WebP, JPEG, or PNG image" });
  }

  const image = await readBinaryBody(req, maxPhoneUnitImageBytes);
  if (!image) return json(res, 413, { error: `${label} must be 5 MB or smaller` });

  const fileType = getImageFileType(image);
  if (!fileType || fileType.contentType !== contentType) {
    return json(res, 415, { error: "The uploaded file is not a valid image of the selected type" });
  }

  const fileName = `${randomUUID()}.${fileType.extension}`;
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, fileName), image, { flag: "wx", mode: 0o644 });

  return json(res, 201, { [responseKey]: `${urlPrefix}/${fileName}` });
}

async function deleteProductImage(req, res) {
  const session = await requireAdmin(req, res);
  if (!session) return;

  const fileMatch = String(req.url || "").match(/^\/api\/admin\/product-images\/([a-f0-9-]{36}\.(?:webp|jpg|png))$/);
  if (!fileMatch) return json(res, 400, { error: "Invalid product image filename" });

  const targetPath = resolve(productImagesPath, fileMatch[1]);
  if (!targetPath.startsWith(`${resolve(productImagesPath)}${sep}`)) {
    return json(res, 404, { error: "Image was not found" });
  }

  try {
    await unlink(targetPath);
  } catch (error) {
    if (error.code === "ENOENT") return json(res, 404, { error: "Image was not found" });
    throw error;
  }

  return json(res, 200, { ok: true });
}

async function uploadPhoneUnitImage(req, res) {
  return uploadImage(req, res, {
    directory: phoneUnitImagesPath,
    urlPrefix: "/api/phone-images/units",
    responseKey: "unitPhotoPath",
    label: "Phone photos",
  });
}

async function uploadProductImage(req, res) {
  return uploadImage(req, res, {
    directory: productImagesPath,
    urlPrefix: "/api/product-images",
    responseKey: "imagePath",
    label: "Product photos",
  });
}

async function serveImage(req, res, { directory, urlPrefix, pathPattern }) {
  const imageUrl = new URL(req.url || "/", "http://localhost");
  const imagePath = imageUrl.pathname.slice(urlPrefix.length);
  if (!pathPattern.test(imagePath)) {
    return json(res, 404, { error: "Image was not found" });
  }

  const targetPath = resolve(directory, imagePath);
  if (!targetPath.startsWith(`${resolve(directory)}${sep}`)) {
    return json(res, 404, { error: "Image was not found" });
  }

  let image;
  try {
    image = await readFile(targetPath);
  } catch (error) {
    if (error.code === "ENOENT") return json(res, 404, { error: "Image was not found" });
    throw error;
  }

  const extension = imagePath.split(".").pop();
  const contentType = extension === "webp" ? "image/webp" : extension === "jpg" ? "image/jpeg" : "image/png";
  res.writeHead(200, {
    "Content-Type": contentType,
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(image);
}

async function servePhoneUnitImage(req, res) {
  return serveImage(req, res, {
    directory: phoneImagesPath,
    urlPrefix: "/api/phone-images/",
    pathPattern: /^units\/[a-zA-Z0-9-]+\.(?:webp|jpg|png)$/,
  });
}

async function serveProductImage(req, res) {
  return serveImage(req, res, {
    directory: productImagesPath,
    urlPrefix: "/api/product-images/",
    pathPattern: /^[a-f0-9-]{36}\.(?:webp|jpg|png)$/,
  });
}

async function readOptionalJson(filePath) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

async function writeJson(filePath, value) {
  await writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 });
}

function getCookie(req, name) {
  const cookie = req.headers.cookie?.split(";").map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  return cookie ? cookie.slice(name.length + 1) : "";
}

function getAdminSession(req) {
  return sessionStore.get(getCookie(req, "jg_admin_session"));
}

function trustedAdminRequest(req) {
  const origin = req.headers.origin;
  const allowedOrigins = new Set(
    (process.env.ADMIN_ALLOWED_ORIGINS || "http://localhost:81,http://127.0.0.1:81")
      .split(",")
      .map((allowedOrigin) => allowedOrigin.trim())
      .filter(Boolean),
  );
  return isTrustedAdminRequest(
    origin,
    req.headers["x-forwarded-host"] || req.headers.host,
    req.headers["x-forwarded-proto"] === "https" || Boolean(req.socket?.encrypted),
    req.headers["sec-fetch-site"],
    allowedOrigins,
    req.headers.referer,
  );
}

function setSessionCookie(res, token) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader("Set-Cookie", `jg_admin_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800${secure}`);
}

function clearSessionCookie(res) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader("Set-Cookie", `jg_admin_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${secure}`);
}

function checkLoginLimit(ipAddress) {
  const now = Date.now();
  const attempt = loginAttempts.get(ipAddress);
  if (!attempt || now - attempt.startedAt >= 15 * 60 * 1000) {
    loginAttempts.set(ipAddress, { count: 0, startedAt: now });
    return true;
  }
  return attempt.count < 5;
}

function recordLoginFailure(ipAddress) {
  const attempt = loginAttempts.get(ipAddress) || { count: 0, startedAt: Date.now() };
  attempt.count += 1;
  loginAttempts.set(ipAddress, attempt);
}

async function requireAdmin(req, res) {
  if (!trustedAdminRequest(req)) {
    json(res, 403, { error: "Untrusted request origin" });
    return null;
  }
  const session = getAdminSession(req);
  if (!session) {
    json(res, 401, { error: "Admin sign-in required" });
    return null;
  }
  const users = await readAdminUsers(adminUsersPath);
  if (!users.some((user) => normalizeUsername(user.username) === session.username)) {
    sessionStore.delete(getCookie(req, "jg_admin_session"));
    json(res, 401, { error: "Admin account is no longer active" });
    return null;
  }
  return session;
}

async function handleAdminLogin(req, res) {
  if (!trustedAdminRequest(req)) return json(res, 403, { error: "Untrusted request origin" });
  const ipAddress = req.socket.remoteAddress || "unknown";
  if (!checkLoginLimit(ipAddress)) return json(res, 429, { error: "Too many sign-in attempts. Try again in 15 minutes." });

  const body = await readJsonBody(req);
  const username = normalizeUsername(body.username);
  const users = await readAdminUsers(adminUsersPath);
  const user = users.find((entry) => normalizeUsername(entry.username) === username);
  if (!verifyAdminPassword(body.password, user)) {
    recordLoginFailure(ipAddress);
    return json(res, 401, { error: "Invalid username or password" });
  }

  loginAttempts.delete(ipAddress);
  setSessionCookie(res, sessionStore.create(username));
  return json(res, 200, { username });
}

async function handleAdminApi(req, res) {
  if (req.method === "POST" && req.url === "/api/admin/login") return handleAdminLogin(req, res);
  if (req.method === "POST" && req.url === "/api/admin/phone-unit-images") {
    return uploadPhoneUnitImage(req, res);
  }
  if (req.method === "POST" && req.url === "/api/admin/product-images") {
    return uploadProductImage(req, res);
  }
  if (req.method === "DELETE" && req.url?.startsWith("/api/admin/product-images/")) {
    return deleteProductImage(req, res);
  }
  if (req.method === "GET" && req.url === "/api/admin/session") {
    const session = getAdminSession(req);
    if (session) {
      const users = await readAdminUsers(adminUsersPath);
      if (!users.some((user) => normalizeUsername(user.username) === session.username)) {
        sessionStore.delete(getCookie(req, "jg_admin_session"));
        return json(res, 200, { authenticated: false, username: null });
      }
    }
    return json(res, 200, { authenticated: Boolean(session), username: session?.username || null });
  }
  if (req.method === "POST" && req.url === "/api/admin/logout") {
    if (!trustedAdminRequest(req)) return json(res, 403, { error: "Untrusted request origin" });
    sessionStore.delete(getCookie(req, "jg_admin_session"));
    clearSessionCookie(res);
    return json(res, 200, { ok: true });
  }

  if (req.url === "/api/admin/products" && (req.method === "GET" || req.method === "PUT")) {
    const session = await requireAdmin(req, res);
    if (!session) return;
    if (req.method === "GET") {
      const runtimeProducts = await readOptionalJson(productsPath);
      const products = Array.isArray(runtimeProducts)
        ? runtimeProducts
        : await readOptionalJson(join(rootDir, "public", "products.json")).then((snapshot) => snapshot?.products);
      return json(res, 200, { products: Array.isArray(products) ? products : [] });
    }
    const body = await readJsonBody(req);
    if (!Array.isArray(body.products)) return json(res, 400, { error: "Products must be an array" });
    await writeJson(productsPath, body.products);
    return json(res, 200, { ok: true });
  }

  if (req.url === "/api/admin/site-content" && (req.method === "GET" || req.method === "PUT")) {
    const session = await requireAdmin(req, res);
    if (!session) return;
    if (req.method === "GET") return json(res, 200, { content: await readOptionalJson(siteContentPath) });
    const body = await readJsonBody(req);
    if (!body.content || typeof body.content !== "object" || Array.isArray(body.content)) {
      return json(res, 400, { error: "Site content must be an object" });
    }
    await writeJson(siteContentPath, body.content);
    return json(res, 200, { ok: true });
  }

  if (req.method === "GET" && req.url === "/api/admin/orders") {
    const session = await requireAdmin(req, res);
    if (!session) return;
    const orders = await loadOrders();
    return json(res, 200, { orders: Object.values(orders).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) });
  }

  const orderStatusMatch = req.url?.match(/^\/api\/admin\/orders\/([^/]+)\/status$/);
  if (req.method === "PATCH" && orderStatusMatch) {
    const session = await requireAdmin(req, res);
    if (!session) return;
    const txRef = decodeURIComponent(orderStatusMatch[1]);
    const orders = await loadOrders();
    const order = orders[txRef];
    if (!order) return json(res, 404, { error: "Order was not found" });

    const body = await readJsonBody(req);
    if (!["paid", "refunded", "cancelled"].includes(body.status)) {
      return json(res, 400, { error: "Status must be paid, refunded, or cancelled" });
    }
    const validTransition =
      (order.status === "pending" && ["paid", "cancelled"].includes(body.status)) ||
      (order.status === "paid" && body.status === "refunded");
    if (!validTransition) return json(res, 409, { error: `Cannot change an order from ${order.status} to ${body.status}` });

    order.status = body.status;
    order.updatedAt = new Date().toISOString();
    order.updatedBy = session.username;
    if (body.status === "paid") {
      order.paidAt = order.paidAt || order.updatedAt;
      order.paymentReference = String(body.paymentReference || "").trim().slice(0, 100);
    }
    if (body.status === "refunded") order.refundedAt = order.updatedAt;
    await saveOrders(orders);
    return json(res, 200, { order });
  }

  return json(res, 404, { error: "Not found" });
}

async function createSiteOrder(req, res) {
  const body = await readJsonBody(req);
  const orderDetails = await prepareOrder(body);
  if (!orderDetails) {
    return json(res, 400, { error: "Valid customer details and order items are required" });
  }

  const { customer, normalizedItems, amount, shippingAddress } = orderDetails;
  const orders = await loadOrders();
  const txRef = createTxRef();
  const order = {
    txRef,
    status: "pending",
    amount,
    currency: "NGN",
    customer,
    shippingAddress,
    items: normalizedItems,
    createdAt: new Date().toISOString(),
  };
  orders[txRef] = order;
  await saveOrders(orders);
  return json(res, 201, { order: { txRef, amount, status: order.status } });
}

async function prepareOrder(body) {
  const inputCustomer = body.customer || {};
  const items = Array.isArray(body.items) ? body.items : [];
  const catalog = getPublicProducts(
    await readOptionalJson(productsPath) || JSON.parse(await readFile(defaultCatalogPath, "utf8")),
  );
  const catalogById = new Map(catalog.map((product) => [String(product.id), product]));
  const normalizedItems = items.map((item) => resolveOrderItem(catalogById.get(String(item?.id)), item));
  const amount = normalizedItems.reduce((total, item) => total + (item ? item.price * item.quantity : 0), 0);

  if (
    !String(inputCustomer.name || "").trim() ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(inputCustomer.email || "")) ||
    !String(inputCustomer.phone || "").trim() ||
    !items.length ||
    normalizedItems.some((item) => !item) ||
    amount <= 0
  ) {
    return null;
  }

  return {
    customer: {
      name: String(inputCustomer.name).trim().slice(0, 120),
      email: String(inputCustomer.email).trim().toLowerCase().slice(0, 254),
      phone: String(inputCustomer.phone).trim().slice(0, 40),
    },
    shippingAddress: String(body.shippingAddress || "").slice(0, 500),
    normalizedItems,
    amount,
  };
}

function paystackCallbackUrl(req) {
  const configuredUrl = String(process.env.PAYSTACK_CALLBACK_URL || "").trim();
  if (configuredUrl) {
    try {
      const callback = new URL(configuredUrl);
      if (!["http:", "https:"].includes(callback.protocol)) {
        throw new Error("PAYSTACK_CALLBACK_URL must use HTTP or HTTPS");
      }
      callback.pathname = "/checkout";
      callback.search = "";
      callback.hash = "";
      return callback.toString();
    } catch {
      throw new Error("PAYSTACK_CALLBACK_URL must be a valid HTTP or HTTPS URL");
    }
  }

  const forwardedHost = String(req.headers["x-forwarded-host"] || "").trim().split(",")[0].trim();
  const forwardedProto = String(req.headers["x-forwarded-proto"] || "").trim().split(",")[0].trim();
  const requestHost = forwardedHost || String(req.headers.host || "").trim();
  const requestProto = forwardedProto || "http";

  if (!requestHost || !["http", "https"].includes(requestProto)) {
    throw new Error("A valid public checkout URL is required to initialize Paystack");
  }

  return `${requestProto}://${requestHost}/checkout`;
}

async function createPaystackPayment(req, res) {
  const secretKey = String(process.env.PAYSTACK_SECRET_KEY || "").trim();
  if (!secretKey) {
    return json(res, 503, {
      error: "Paystack is not configured. Add PAYSTACK_SECRET_KEY to the server .env file.",
      code: "MISSING_PAYSTACK_SECRET_KEY",
    });
  }

  const body = await readJsonBody(req);
  const orderDetails = await prepareOrder(body);
  if (!orderDetails) {
    return json(res, 400, { error: "Valid customer details and order items are required" });
  }

  let callbackUrl;
  try {
    callbackUrl = paystackCallbackUrl(req);
  } catch (error) {
    return json(res, 400, { error: error.message });
  }

  const orders = await loadOrders();
  const txRef = `JG-PS-${Date.now()}-${randomBytes(8).toString("hex")}`;
  const order = {
    txRef,
    status: "pending",
    provider: "paystack",
    amount: orderDetails.amount,
    currency: "NGN",
    customer: orderDetails.customer,
    shippingAddress: orderDetails.shippingAddress,
    items: orderDetails.normalizedItems,
    createdAt: new Date().toISOString(),
  };
  orders[txRef] = order;
  await saveOrders(orders);

  try {
    const authorizationUrl = await initializePaystackTransaction({
      secretKey,
      email: order.customer.email,
      amount: order.amount,
      reference: txRef,
      callbackUrl,
    });
    return json(res, 200, {
      txRef,
      amount: order.amount,
      currency: order.currency,
      authorizationUrl,
    });
  } catch (error) {
    console.error("Paystack initialization failed:", error);
    return json(res, 502, { error: "Could not initialize Paystack checkout. Please try again." });
  }
}

async function verifyPaystackPayment(req, res) {
  const secretKey = String(process.env.PAYSTACK_SECRET_KEY || "").trim();
  if (!secretKey) {
    return json(res, 503, {
      error: "Paystack is not configured. Add PAYSTACK_SECRET_KEY to the server .env file.",
      code: "MISSING_PAYSTACK_SECRET_KEY",
    });
  }

  const body = await readJsonBody(req);
  const reference = String(body.reference || "").trim();
  if (!reference) return json(res, 400, { error: "A transaction reference is required" });

  const orders = await loadOrders();
  const order = orders[reference];
  if (!order || order.provider !== "paystack") {
    return json(res, 404, { error: "Paystack order reference was not found" });
  }
  if (order.status === "paid") {
    return json(res, 200, {
      status: "paid",
      order: { txRef: order.txRef, amount: order.amount, currency: order.currency },
    });
  }
  if (order.status !== "pending") {
    return json(res, 409, { error: `Cannot verify an order with status ${order.status}` });
  }

  let transaction;
  try {
    transaction = await verifyPaystackTransaction({ secretKey, reference });
  } catch (error) {
    console.error("Paystack verification failed:", error);
    return json(res, 502, { error: "Could not verify this payment with Paystack. Please try again." });
  }

  if (!isPaystackTransactionVerified(transaction, reference, order)) {
    if (transaction.status === "success") {
      order.status = "verification_failed";
      order.updatedAt = new Date().toISOString();
      order.verification = {
        status: transaction.status,
        reference: transaction.reference,
        currency: transaction.currency,
        amount: transaction.amount,
      };
      await saveOrders(orders);
      return json(res, 400, { error: "Payment details did not match the pending order" });
    }
    return json(res, 402, { error: "Paystack has not confirmed a successful payment" });
  }

  order.status = "paid";
  order.paidAt = new Date().toISOString();
  order.paymentReference = reference;
  order.transactionId = String(transaction.id);
  order.updatedAt = order.paidAt;
  order.verification = {
    status: transaction.status,
    reference: transaction.reference,
    currency: transaction.currency,
    amount: transaction.amount,
  };
  await saveOrders(orders);

  return json(res, 200, {
    status: "paid",
    order: { txRef: order.txRef, amount: order.amount, currency: order.currency },
  });
}

async function receivePaystackWebhook(req, res) {
  const secretKey = String(process.env.PAYSTACK_SECRET_KEY || "").trim();
  if (!secretKey) return json(res, 503, { error: "Paystack is not configured" });

  const rawBody = await readRawBody(req);
  if (!rawBody) return json(res, 413, { error: "Paystack webhook payload is too large" });

  const signature = req.headers["x-paystack-signature"];
  if (!verifyPaystackWebhookSignature({ secretKey, rawBody, signature })) {
    return json(res, 401, { error: "Invalid Paystack webhook signature" });
  }

  let event;
  try {
    event = JSON.parse(rawBody.toString("utf8"));
  } catch {
    return json(res, 400, { error: "Invalid Paystack webhook payload" });
  }
  if (event.event !== "charge.success") return json(res, 200, { received: true });

  const transaction = event.data || {};
  const reference = String(transaction.reference || "");
  const orders = await loadOrders();
  const order = orders[reference];
  if (!order || order.provider !== "paystack") {
    return json(res, 404, { error: "Paystack order reference was not found" });
  }
  if (order.status === "paid") return json(res, 200, { received: true, status: "paid" });
  if (order.status !== "pending") return json(res, 200, { received: true, status: order.status });

  if (!isPaystackTransactionVerified(transaction, reference, order)) {
    return json(res, 400, { error: "Payment details did not match the pending order" });
  }

  order.status = "paid";
  order.paidAt = new Date().toISOString();
  order.paymentReference = reference;
  order.transactionId = String(transaction.id || "");
  order.updatedAt = order.paidAt;
  order.verification = {
    status: transaction.status,
    reference: transaction.reference,
    currency: transaction.currency,
    amount: transaction.amount,
  };
  await saveOrders(orders);
  return json(res, 200, { received: true, status: "paid" });
}

async function createPagaPayment(req, res) {
  const body = await readJsonBody(req);
  const orderDetails = await prepareOrder(body);
  if (!orderDetails) {
    return json(res, 400, { error: "Valid customer details and order items are required" });
  }
  const { customer, normalizedItems, amount, shippingAddress } = orderDetails;

  const orders = await loadOrders();
  const txRef = createTxRef();
  const order = {
    txRef,
    status: "pending",
    provider: "paga",
    amount,
    currency: "NGN",
    customer: {
      name: String(customer.name).slice(0, 120),
      email: String(customer.email).slice(0, 254),
      phone: String(customer.phone).slice(0, 40),
    },
    shippingAddress,
    items: normalizedItems,
    createdAt: new Date().toISOString(),
  };
  orders[txRef] = order;
  await saveOrders(orders);

  const pagaBaseUrl = String(process.env.PAGA_API_BASE_URL || "").replace(/\/+$/, "");
  const pagaApiKey = String(process.env.PAGA_API_KEY || process.env.PAGA_SECRET_KEY || "").trim();

  if (!pagaBaseUrl || !pagaApiKey) {
    return json(res, 200, {
      ok: true,
      provider: "paga",
      txRef,
      amount,
      currency: "NGN",
      paymentUrl: "",
      mode: "demo",
      message: "Paga is not configured yet. Use the WhatsApp fallback for checkout until the live credentials are added.",
    });
  }

  const candidateUrls = [
    `${pagaBaseUrl}/api/v1/payments`,
    `${pagaBaseUrl}/v1/payments`,
    `${pagaBaseUrl}/payments`,
    `${pagaBaseUrl}/transactions`,
  ];

  let lastError = null;
  for (const url of candidateUrls) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${pagaApiKey}`,
          "x-api-key": pagaApiKey,
        },
        body: JSON.stringify({
          amount,
          currency: "NGN",
          reference: txRef,
          description: `Order ${txRef}`,
          customer: {
            name: String(customer.name).slice(0, 120),
            email: String(customer.email).slice(0, 254),
            phone: String(customer.phone).slice(0, 40),
          },
          redirectUrl: String(process.env.PAGA_CALLBACK_URL || process.env.PAGA_REDIRECT_URL || ""),
        }),
      });

      const result = await response.json().catch(() => ({}));
      const paymentUrl = result.paymentUrl || result.checkoutUrl || result.data?.paymentUrl || result.data?.checkoutUrl || result.url || result.data?.link || result.link;

      if (response.ok && paymentUrl) {
        return json(res, 200, {
          ok: true,
          provider: "paga",
          txRef,
          amount,
          currency: "NGN",
          paymentUrl,
          mode: "live",
          providerResponse: result,
        });
      }

      lastError = result;
    } catch (error) {
      lastError = error;
    }
  }

  return json(res, 200, {
    ok: true,
    provider: "paga",
    txRef,
    amount,
    currency: "NGN",
    paymentUrl: "",
    mode: "demo",
    message: "Paga credentials were detected but the payment endpoint could not be reached. The order was still created and the WhatsApp fallback remains available.",
    providerError: lastError instanceof Error ? lastError.message : lastError,
  });
}

function normalizeAmount(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? Math.round(amount) : 0;
}

function createTxRef() {
  return `JG-FLW-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
}

async function createFlutterwaveOrder(req, res) {
  const body = await readJsonBody(req);
  const amount = normalizeAmount(body.amount);
  const currency = String(body.currency || "NGN").toUpperCase();

  if (amount <= 0 || currency !== "NGN") {
    return json(res, 400, { error: "Invalid order amount or currency" });
  }

  if (!body.customer?.email || !body.customer?.name || !body.customer?.phone) {
    return json(res, 400, { error: "Customer name, email, and phone are required" });
  }

  const orders = await loadOrders();
  const txRef = createTxRef();
  orders[txRef] = {
    txRef,
    status: "pending",
    amount,
    currency,
    customer: body.customer,
    shippingAddress: body.shippingAddress || "",
    items: Array.isArray(body.items) ? body.items : [],
    createdAt: new Date().toISOString(),
  };
  await saveOrders(orders);

  return json(res, 201, { txRef, amount, currency });
}

async function verifyFlutterwavePayment(req, res) {
  const secretKey = process.env.FLUTTERWAVE_SECRET_KEY;
  if (!secretKey) {
    return json(res, 500, {
      error: "Flutterwave secret key is not configured on the server",
      code: "MISSING_FLUTTERWAVE_SECRET_KEY",
    });
  }

  const body = await readJsonBody(req);
  const transactionId = String(body.transactionId || "");
  const txRef = String(body.txRef || "");

  if (!transactionId || !txRef) {
    return json(res, 400, { error: "transactionId and txRef are required" });
  }

  const orders = await loadOrders();
  const order = orders[txRef];
  if (!order) {
    return json(res, 404, { error: "Order reference was not found" });
  }

  const response = await fetch(`${flutterwaveVerifyUrl}/${encodeURIComponent(transactionId)}/verify`, {
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
  });
  const result = await response.json();

  if (!response.ok || result.status !== "success" || !result.data) {
    order.status = "verification_failed";
    order.updatedAt = new Date().toISOString();
    order.verification = result;
    await saveOrders(orders);
    return json(res, 400, { error: "Flutterwave could not verify this transaction" });
  }

  const transaction = result.data;
  const paidAmount = normalizeAmount(transaction.amount);
  const expectedAmount = normalizeAmount(order.amount);
  const verified =
    transaction.status === "successful" &&
    transaction.tx_ref === txRef &&
    String(transaction.currency).toUpperCase() === order.currency &&
    paidAmount >= expectedAmount;

  order.status = verified ? "paid" : "verification_failed";
  if (verified) order.amount = paidAmount;
  order.transactionId = transactionId;
  order.updatedAt = new Date().toISOString();
  order.verification = {
    status: transaction.status,
    txRef: transaction.tx_ref,
    currency: transaction.currency,
    amount: transaction.amount,
  };
  await saveOrders(orders);

  if (!verified) {
    return json(res, 400, { error: "Transaction details did not match the pending order" });
  }

  return json(res, 200, {
    status: "paid",
    order: {
      txRef: order.txRef,
      amount: order.amount,
      currency: order.currency,
      transactionId,
    },
  });
}

await loadEnvFile();

const server = createServer(async (req, res) => {
  try {
    if (req.method === "OPTIONS") {
      res.writeHead(204);
      return res.end();
    }
    if (req.method === "GET" && req.url?.startsWith("/api/product-images/")) {
      return await serveProductImage(req, res);
    }
    if (req.method === "GET" && req.url?.startsWith("/api/phone-images/")) {
      return await servePhoneUnitImage(req, res);
    }
    if (req.url?.startsWith("/api/admin/")) return await handleAdminApi(req, res);
    if (req.method === "GET" && req.url === "/api/products") {
      const runtimeProducts = await readOptionalJson(productsPath);
      const snapshot = await readOptionalJson(join(rootDir, "public", "products.json"));
      const catalog = Array.isArray(runtimeProducts)
        ? runtimeProducts
        : Array.isArray(snapshot?.products)
          ? snapshot.products
          : [];
      return json(res, 200, { products: getPublicProducts(catalog) });
    }
    if (req.method === "GET" && req.url === "/api/site-content") {
      return json(res, 200, { content: await readOptionalJson(siteContentPath) });
    }
    if (req.method === "GET" && req.url === "/api/health") {
      return json(res, 200, {
        ok: true,
        flutterwaveSecretConfigured: Boolean(process.env.FLUTTERWAVE_SECRET_KEY),
        pagaConfigured: Boolean(process.env.PAGA_API_BASE_URL && process.env.PAGA_API_KEY),
        paystackConfigured: Boolean(process.env.PAYSTACK_SECRET_KEY),
      });
    }
    if (req.method === "POST" && req.url === "/api/flutterwave/orders") {
      return createFlutterwaveOrder(req, res);
    }
    if (req.method === "POST" && req.url === "/api/orders") {
      return createSiteOrder(req, res);
    }
    if (req.method === "POST" && req.url === "/api/paystack/initialize") {
      return createPaystackPayment(req, res);
    }
    if (req.method === "POST" && req.url === "/api/paystack/verify") {
      return verifyPaystackPayment(req, res);
    }
    if (req.method === "POST" && req.url === "/api/paystack/webhook") {
      return receivePaystackWebhook(req, res);
    }
    if (req.method === "POST" && (req.url === "/api/paga/create-payment" || req.url === "/api/payments/paga")) {
      return createPagaPayment(req, res);
    }
    if (req.method === "POST" && req.url === "/api/flutterwave/verify") {
      return verifyFlutterwavePayment(req, res);
    }

    return json(res, 404, { error: "Not found" });
  } catch (error) {
    console.error(error);
    return json(res, 500, { error: "Server error" });
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Johnson Gadgets API running at http://127.0.0.1:${port}`);
});
