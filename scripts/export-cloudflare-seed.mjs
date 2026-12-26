import fs from "node:fs";

const sqlString = (value) => `'${String(value ?? "").replace(/'/g, "''")}'`;

const readJson = (path) => JSON.parse(fs.readFileSync(path, "utf8").replace(/^\uFEFF/, ""));

const products = readJson("server/products.json");
const orders = readJson("server/orders.json");
const users = readJson("server/admin-users.json");
const siteContent = readJson("server/site-content.json");

if (!Array.isArray(products)) throw new Error("server/products.json must be an array");

const statements = [];
for (const product of products) {
  statements.push(`INSERT OR REPLACE INTO products (id,data,updated_at) VALUES (${sqlString(product.id)},${sqlString(JSON.stringify(product))},${sqlString(new Date().toISOString())});`);
}
for (const [txRef, order] of Object.entries(orders)) {
  const data = typeof order === "object" ? order : { txRef };
  statements.push(`INSERT OR REPLACE INTO orders (tx_ref,data,status,created_at,updated_at) VALUES (${sqlString(txRef)},${sqlString(JSON.stringify(data))},${sqlString(data.status || "pending")},${sqlString(data.createdAt || new Date().toISOString())},${sqlString(data.updatedAt || null)});`);
}
for (const user of users) {
  statements.push(`INSERT OR REPLACE INTO admin_users (username,salt,password_hash,algorithm,updated_at) VALUES (${sqlString(user.username)},${sqlString(user.salt || "")},${sqlString(user.passwordHash || "")},'scrypt',${sqlString(user.updatedAt || new Date().toISOString())});`);
}
statements.push(`INSERT OR REPLACE INTO site_content (id,data,updated_at) VALUES (1,${sqlString(JSON.stringify(siteContent))},${sqlString(new Date().toISOString())});`);

fs.writeFileSync("migrations/0002_seed.sql", `${statements.join("\n\n")}\n`, "utf8");
console.log(`Generated migrations/0002_seed.sql with ${products.length} products, ${Object.keys(orders).length} orders, ${users.length} admins, and site content.`);
