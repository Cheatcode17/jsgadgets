import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getPublicProducts } from "../server/catalog.mjs";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = join(rootDir, "server", "products.json");
const outputPath = join(rootDir, "public", "products.json");

if (!existsSync(sourcePath)) {
  console.log("Local catalog not found; keeping the committed public catalog snapshot.");
} else {
  const source = JSON.parse((await readFile(sourcePath, "utf8")).replace(/^\uFEFF/, ""));
  if (!Array.isArray(source)) throw new TypeError("The local product catalog must be an array");

  const publicProducts = getPublicProducts(source);
  await writeFile(outputPath, `${JSON.stringify({ products: publicProducts }, null, 2)}\n`);
  console.log(`Exported ${publicProducts.length} public products to public/products.json.`);
}