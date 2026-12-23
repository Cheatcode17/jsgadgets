import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const rootDir = join(scriptDir, "..");
const modelsPath = join(rootDir, "src", "data", "phone-models.json");
const runtimeProductsPath = join(rootDir, "server", "products.json");
const defaultProductsPath = join(rootDir, "server", "default-catalog.json");

export function normalizePhoneName(name) {
  return String(name)
    .toLowerCase()
    .replace(/\b\d+(?:\.\d+)?\s*(?:gb|tb)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function proposePhoneModelKey(name, models) {
  const normalizedName = normalizePhoneName(name);
  const model = models.find((entry) => normalizePhoneName(entry.display_name) === normalizedName);
  return model?.model_key ?? null;
}

export function proposePhoneModelBackfill(products, models) {
  const proposals = [];
  const unmatched = [];

  for (const product of products) {
    if (String(product.category || "").trim().toLowerCase() !== "phones") continue;
    const modelKey = proposePhoneModelKey(product.name, models);
    if (modelKey) {
      proposals.push({ id: String(product.id), name: String(product.name), modelKey });
    } else {
      unmatched.push({ id: String(product.id), name: String(product.name), category: product.category });
    }
  }

  return { proposals, unmatched };
}

async function main() {
  const models = JSON.parse(await readFile(modelsPath, "utf8"));
  const productsPath = process.argv[2] ? join(process.cwd(), process.argv[2]) : runtimeProductsPath;
  let products;

  try {
    products = JSON.parse(await readFile(productsPath, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT" || process.argv[2]) throw error;
    products = JSON.parse(await readFile(defaultProductsPath, "utf8"));
  }

  const { proposals, unmatched } = proposePhoneModelBackfill(products, models);
  const report = {
    source: productsPath,
    applied: false,
    proposals,
    unmatched,
  };
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
