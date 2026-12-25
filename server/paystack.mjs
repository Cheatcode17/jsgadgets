import { createHmac, timingSafeEqual } from "node:crypto";

const paystackApiUrl = "https://api.paystack.co";

export function verifyPaystackWebhookSignature({ secretKey, rawBody, signature }) {
  if (
    !secretKey ||
    !Buffer.isBuffer(rawBody) ||
    typeof signature !== "string" ||
    !/^[a-f\d]{128}$/i.test(signature)
  ) {
    return false;
  }

  const expected = createHmac("sha512", secretKey).update(rawBody).digest();
  const received = Buffer.from(signature, "hex");
  return received.length === expected.length && timingSafeEqual(received, expected);
}

export function isPaystackTransactionVerified(transaction, reference, order) {
  return (
    transaction.status === "success" &&
    transaction.reference === reference &&
    String(transaction.currency).toUpperCase() === order.currency &&
    Number(transaction.amount) === order.amount * 100
  );
}

async function readResponse(response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

export async function initializePaystackTransaction({
  secretKey,
  email,
  amount,
  reference,
  callbackUrl,
  fetchImpl = fetch,
}) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error("A valid customer email address is required");
  }
  if (!Number.isInteger(amount) || amount <= 0) {
    throw new Error("A valid payment amount is required");
  }
  if (!String(reference || "").trim()) {
    throw new Error("A transaction reference is required");
  }

  const response = await fetchImpl(`${paystackApiUrl}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: normalizedEmail,
      amount: amount * 100,
      currency: "NGN",
      reference,
      callback_url: callbackUrl,
    }),
  });
  const result = await readResponse(response);

  if (!response.ok || result.status !== true || !result.data?.authorization_url) {
    throw new Error(result.message || "Paystack could not initialize this transaction");
  }

  return result.data.authorization_url;
}

export async function verifyPaystackTransaction({ secretKey, reference, fetchImpl = fetch }) {
  const response = await fetchImpl(
    `${paystackApiUrl}/transaction/verify/${encodeURIComponent(reference)}`,
    { headers: { Authorization: `Bearer ${secretKey}` } },
  );
  const result = await readResponse(response);

  if (!response.ok || result.status !== true || !result.data) {
    throw new Error(result.message || "Paystack could not verify this transaction");
  }

  return result.data;
}
