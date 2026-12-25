import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isPaystackTransactionVerified,
  initializePaystackTransaction,
  verifyPaystackTransaction,
  verifyPaystackWebhookSignature,
} from "./paystack.mjs";

describe("Paystack transactions", () => {
  it("initializes NGN payments in kobo using the server-calculated amount", async () => {
    let request;
    const authorizationUrl = await initializePaystackTransaction({
      secretKey: "sk_test_example",
      email: "customer@example.com",
      amount: 2500,
      reference: "JG-PS-order-reference",
      callbackUrl: "http://localhost:81/checkout",
      fetchImpl: async (url, options) => {
        request = { url, options };
        return Response.json({
          status: true,
          data: { authorization_url: "https://checkout.paystack.com/example" },
        });
      },
    });

    assert.equal(authorizationUrl, "https://checkout.paystack.com/example");
    assert.equal(request.url, "https://api.paystack.co/transaction/initialize");
    assert.equal(request.options.headers.Authorization, "Bearer sk_test_example");
    assert.deepEqual(JSON.parse(request.options.body), {
      email: "customer@example.com",
      amount: 250000,
      currency: "NGN",
      reference: "JG-PS-order-reference",
      callback_url: "http://localhost:81/checkout",
    });
  });

  it("surfaces Paystack initialization failures", async () => {
    await assert.rejects(
      initializePaystackTransaction({
        secretKey: "sk_test_example",
        email: "customer@example.com",
        amount: 2500,
        reference: "JG-PS-order-reference",
        callbackUrl: "http://localhost:81/checkout",
        fetchImpl: async () => Response.json(
          { status: false, message: "Invalid key" },
          { status: 401 },
        ),
      }),
      /Invalid key/,
    );
  });

  it("verifies the Paystack transaction using its reference", async () => {
    let request;
    const transaction = { status: "success", reference: "JG-PS-order-reference", amount: 250000 };
    const result = await verifyPaystackTransaction({
      secretKey: "sk_test_example",
      reference: transaction.reference,
      fetchImpl: async (url, options) => {
        request = { url, options };
        return Response.json({ status: true, data: transaction });
      },
    });

    assert.equal(request.url, "https://api.paystack.co/transaction/verify/JG-PS-order-reference");
    assert.equal(request.options.headers.Authorization, "Bearer sk_test_example");
    assert.deepEqual(result, transaction);
  });

  it("validates Paystack webhook signatures against the raw request body", async () => {
    const { createHmac } = await import("node:crypto");
    const secretKey = "sk_test_example";
    const rawBody = Buffer.from('{"event":"charge.success"}');
    const signature = createHmac("sha512", secretKey).update(rawBody).digest("hex");

    assert.equal(verifyPaystackWebhookSignature({ secretKey, rawBody, signature }), true);
    assert.equal(verifyPaystackWebhookSignature({ secretKey, rawBody, signature: "a".repeat(128) }), false);
    assert.equal(verifyPaystackWebhookSignature({ secretKey, rawBody, signature: "invalid" }), false);
    assert.equal(verifyPaystackWebhookSignature({ secretKey, rawBody, signature: [signature] }), false);
  });

  it("accepts only successful transactions matching the pending order", () => {
    const reference = "JG-PS-order-reference";
    const order = { amount: 2500, currency: "NGN" };
    const transaction = { status: "success", reference, currency: "NGN", amount: 250000 };

    assert.equal(isPaystackTransactionVerified(transaction, reference, order), true);
    assert.equal(isPaystackTransactionVerified({ ...transaction, amount: 1 }, reference, order), false);
    assert.equal(isPaystackTransactionVerified({ ...transaction, currency: "USD" }, reference, order), false);
    assert.equal(isPaystackTransactionVerified({ ...transaction, reference: "other" }, reference, order), false);
    assert.equal(isPaystackTransactionVerified({ ...transaction, status: "failed" }, reference, order), false);
  });

  it("rejects invalid customer email addresses before calling Paystack", async () => {
    await assert.rejects(
      initializePaystackTransaction({
        secretKey: "sk_test_example",
        email: "customer at example",
        amount: 2500,
        reference: "JG-PS-order-reference",
        callbackUrl: "http://localhost:81/checkout",
        fetchImpl: async () => Response.json({ status: true }),
      }),
      /valid customer email/i,
    );
  });
});
