import assert from "node:assert/strict";
import { describe, it } from "node:test";
import models from "../src/data/phone-models.json" with { type: "json" };
import { proposePhoneModelBackfill, proposePhoneModelKey } from "./propose-phone-model-backfill.mjs";

describe("phone model backfill proposals", () => {
  it("maps every seeded model to its own exact key and image filename", () => {
    assert.equal(models.length, 13);
    for (const model of models) {
      assert.equal(proposePhoneModelKey(model.display_name, models), model.model_key);
      assert.equal(model.image_path, `${model.model_key}.webp`);
    }
  });

  it("strips storage sizes before exact name matching", () => {
    assert.equal(proposePhoneModelKey("  IPHONE 11 PRO MAX 256GB  ", models), "iphone-11-pro-max");
    assert.equal(proposePhoneModelKey("iPhone 11 Pro Max 1 TB", models), "iphone-11-pro-max");
  });

  it("does not use substring or fuzzy matching", () => {
    assert.equal(proposePhoneModelKey("iPhone 11 Pro Max Plus", models), null);
    assert.equal(proposePhoneModelKey("iPhone 11", models), "iphone-11");
    assert.equal(proposePhoneModelKey("iPhone 11 Pro", models), "iphone-11-pro");
    assert.equal(proposePhoneModelKey("iPhone 11 Pro Max", models), "iphone-11-pro-max");
  });

  it("reports unmatched phone products without proposing an incorrect key", () => {
    const result = proposePhoneModelBackfill([
      { id: "1", name: "iPhone 16 Pro Max", category: "Phones" },
      { id: "2", name: "iPhone 11 Pro Max 256GB", category: "Phones" },
      { id: "3", name: "MacBook Pro 16", category: "Laptops" },
    ], models);

    assert.deepEqual(result.proposals, [
      { id: "2", name: "iPhone 11 Pro Max 256GB", modelKey: "iphone-11-pro-max" },
    ]);
    assert.deepEqual(result.unmatched, [
      { id: "1", name: "iPhone 16 Pro Max", category: "Phones" },
    ]);
  });
});
