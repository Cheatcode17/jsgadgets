import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createAdminUser,
  createSessionStore,
  isTrustedAdminOrigin,
  isTrustedAdminRequest,
  verifyAdminPassword,
} from "./admin-auth.mjs";

describe("local admin authentication", () => {
  it("stores a salted password hash and verifies credentials", () => {
    const user = createAdminUser("StoreAdmin", "correct horse battery staple");

    assert.equal(user.username, "storeadmin");
    assert.equal(user.passwordHash.includes("correct horse battery staple"), false);
    assert.equal(verifyAdminPassword("correct horse battery staple", user), true);
    assert.equal(verifyAdminPassword("incorrect password", user), false);
  });

  it("expires and revokes server-side sessions", () => {
    const sessions = createSessionStore(60_000);
    const token = sessions.create("storeadmin");

    assert.equal(sessions.get(token)?.username, "storeadmin");
    sessions.delete(token);
    assert.equal(sessions.get(token), null);
  });

  it("allows same-origin admin requests from a LAN host but rejects other origins", () => {
    const allowedOrigins = new Set(["http://localhost:81", "http://127.0.0.1:81"]);

    assert.equal(
      isTrustedAdminOrigin("http://192.168.1.118:81", "192.168.1.118:81", false, allowedOrigins),
      true,
    );
    assert.equal(
      isTrustedAdminOrigin("https://attacker.example", "192.168.1.118:81", false, allowedOrigins),
      false,
    );
    assert.equal(
      isTrustedAdminOrigin("http://192.168.1.118:81/path", "192.168.1.118:81", false, allowedOrigins),
      false,
    );
  });

  it("allows same-origin browser requests forwarded through the development proxy", () => {
    const allowedOrigins = new Set(["http://localhost:81", "http://127.0.0.1:81"]);

    assert.equal(
      isTrustedAdminRequest(
        "http://192.168.1.118:81",
        "192.168.1.118:81",
        false,
        undefined,
        allowedOrigins,
      ),
      true,
    );
    assert.equal(
      isTrustedAdminRequest(
        "http://attacker.example",
        "127.0.0.1:8787",
        false,
        "cross-site",
        allowedOrigins,
      ),
      false,
    );
  });

  it("uses a same-origin referrer when browsers omit Origin and Fetch Metadata headers", () => {
    const allowedOrigins = new Set(["http://localhost:81", "http://127.0.0.1:81"]);

    assert.equal(
      isTrustedAdminRequest(
        undefined,
        "192.168.1.118:81",
        false,
        undefined,
        allowedOrigins,
        "http://192.168.1.118:81/admin",
      ),
      true,
    );
    assert.equal(
      isTrustedAdminRequest(
        undefined,
        "192.168.1.118:81",
        false,
        undefined,
        allowedOrigins,
        "https://attacker.example/admin",
      ),
      false,
    );
  });
});