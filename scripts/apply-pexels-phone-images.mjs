import fs from "node:fs";

const catalogPath = "server/products.json";
const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));

if (!Array.isArray(catalog)) throw new Error("server/products.json must contain an array");

const pathByModel = {
  "iPhone 7": "/phone-images/pexels/iphone-7.jpg",
  "iPhone XR": "/phone-images/pexels/iphone-14-pro-max.jpg",
  "iPhone 14": "/phone-images/pexels/iphone-14-pro-max.jpg",
  "iPhone 14 Pro": "/phone-images/pexels/iphone-14-pro-max.jpg",
  "iPhone 14 Pro Max": "/phone-images/pexels/iphone-14-pro-max.jpg",
  "iPhone 15": "/phone-images/pexels/iphone-15-pro-max.jpg",
  "iPhone 15 Plus": "/phone-images/pexels/iphone-15-pro-max.jpg",
  "iPhone 15 Pro": "/phone-images/pexels/iphone-15-pro-max.jpg",
  "iPhone 15 Pro Max": "/phone-images/pexels/iphone-15-pro-max.jpg",
  "iPhone 16": "/phone-images/pexels/iphone-16.jpg",
  "iPhone 16 Plus": "/phone-images/pexels/iphone-16.jpg",
  "iPhone 16 Pro Max": "/phone-images/pexels/iphone-16.jpg",
  "iPhone 17 Pro": "/phone-images/pexels/iphone-17-pro.jpg",
  "iPhone 17 Pro Max": "/phone-images/pexels/iphone-17-pro.jpg",
  "iPhone Air": "/phone-images/pexels/iphone-17-pro.jpg",
  "Google Pixel 5a": "/phone-images/pexels/google-pixel-9.jpg",
  "Google Pixel 7a": "/phone-images/pexels/google-pixel-9.jpg",
  "Google Pixel 7 Pro": "/phone-images/pexels/google-pixel-9.jpg",
  "Google Pixel 8": "/phone-images/pexels/google-pixel-9.jpg",
  "Google Pixel 8 Pro": "/phone-images/pexels/google-pixel-9.jpg",
  "Google Pixel 9": "/phone-images/pexels/google-pixel-9.jpg",
  "Google Pixel 9 Pro XL": "/phone-images/pexels/google-pixel-9.jpg",
  "Samsung Galaxy S10": "/phone-images/pexels/samsung-galaxy-s10.jpg",
  "Samsung Galaxy S21": "/phone-images/pexels/samsung-galaxy-s22.jpg",
  "Samsung Galaxy S21 Ultra": "/phone-images/pexels/samsung-galaxy-s22.jpg",
  "Samsung Galaxy S21+": "/phone-images/pexels/samsung-galaxy-s22.jpg",
  "Samsung Galaxy S22": "/phone-images/pexels/samsung-galaxy-s22.jpg",
  "Samsung Galaxy S22 Ultra": "/phone-images/pexels/samsung-galaxy-s23.jpg",
  "Samsung Galaxy S23": "/phone-images/pexels/samsung-galaxy-s23.jpg",
  "Samsung Galaxy S24": "/phone-images/pexels/samsung-galaxy-s23.jpg",
  "Samsung Galaxy Z Fold 3": "/phone-images/pexels/samsung-z-fold.jpg",
  "Samsung Galaxy Z Fold 4": "/phone-images/pexels/samsung-z-fold.jpg",
  "Samsung Galaxy Z Fold 6": "/phone-images/pexels/samsung-z-fold.jpg",
};

const modelKeyByName = {
  "iPhone 7": "iphone-7",
  "iPhone XR": "iphone-xr",
  "iPhone 14": "iphone-14",
  "iPhone 14 Pro": "iphone-14-pro",
  "iPhone 14 Pro Max": "iphone-14-pro-max",
  "iPhone 15": "iphone-15",
  "iPhone 15 Plus": "iphone-15-plus",
  "iPhone 15 Pro": "iphone-15-pro",
  "iPhone 15 Pro Max": "iphone-15-pro-max",
  "iPhone 16": "iphone-16",
  "iPhone 16 Plus": "iphone-16-plus",
  "iPhone 16 Pro Max": "iphone-16-pro-max",
  "iPhone 17 Pro": "iphone-17-pro",
  "iPhone 17 Pro Max": "iphone-17-pro-max",
  "iPhone Air": "iphone-air",
};

let changed = 0;
for (const product of catalog) {
  const baseName = product.variantBaseName || product.name;
  const image = pathByModel[baseName];
  if (!image) continue;

  if (product.image !== image) {
    product.image = image;
    changed++;
  }

  const modelKey = modelKeyByName[baseName];
  if (modelKey && product.modelKey !== modelKey) {
    product.modelKey = modelKey;
    changed++;
  }
}

fs.writeFileSync(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`, "utf8");
console.log(`Updated ${changed} product image assignments from Pexels candidates.`);
