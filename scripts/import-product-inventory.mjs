import fs from "node:fs";
import path from "node:path";

const catalogPath = path.resolve("server/products.json");
const serverDir = path.dirname(catalogPath);

const products = [];
function add(id, name, brand, category, price, specs, description, group, base) {
  products.push({
    id, name, brand, category, price, originalPrice: price,
    image: "/placeholder.svg", rating: 0, reviews: 0, specs, description,
    inStock: true, isDraft: false, variantGroupId: group, variantBaseName: base,
  });
}

const iphoneRows = [
["iphone-7-32gb","iPhone 7 32GB",85000,"32GB","iPhone 7"],["iphone-xr-64gb","iPhone XR 64GB",205000,"64GB","iPhone XR"],["iphone-xr-128gb","iPhone XR 128GB",250000,"128GB","iPhone XR"],["iphone-11-64gb","iPhone 11 64GB",250000,"64GB","iPhone 11"],["iphone-11-128gb","iPhone 11 128GB",290000,"128GB","iPhone 11"],["iphone-11-pro-64gb","iPhone 11 Pro 64GB",320000,"64GB","iPhone 11 Pro"],["iphone-11-pro-256gb","iPhone 11 Pro 256GB",350000,"256GB","iPhone 11 Pro"],["iphone-11-pro-max-64gb","iPhone 11 Pro Max 64GB",350000,"64GB","iPhone 11 Pro Max"],["iphone-11-pro-max-256gb","iPhone 11 Pro Max 256GB",400000,"256GB","iPhone 11 Pro Max"],["iphone-12-64gb","iPhone 12 64GB",290000,"64GB","iPhone 12"],["iphone-12-128gb","iPhone 12 128GB",350000,"128GB","iPhone 12"],["iphone-12-pro-128gb","iPhone 12 Pro 128GB",400000,"128GB","iPhone 12 Pro"],["iphone-12-pro-256gb","iPhone 12 Pro 256GB",450000,"256GB","iPhone 12 Pro"],["iphone-12-pro-max-128gb","iPhone 12 Pro Max 128GB",470000,"128GB","iPhone 12 Pro Max"],["iphone-12-pro-max-256gb","iPhone 12 Pro Max 256GB",530000,"256GB","iPhone 12 Pro Max"],["iphone-13-128gb","iPhone 13 128GB",420000,"128GB","iPhone 13"],["iphone-13-256gb","iPhone 13 256GB",470000,"256GB","iPhone 13"],["iphone-13-pro-128gb","iPhone 13 Pro 128GB",520000,"128GB","iPhone 13 Pro"],["iphone-13-pro-256gb","iPhone 13 Pro 256GB",570000,"256GB","iPhone 13 Pro"]
];
for (const [id,name,price,storage,base] of iphoneRows) add(id,name,"Apple","Phones",price,{Storage:storage,Condition:"UK Used"},`UK-used ${base} with ${storage} storage.`,base.toLowerCase().replace(/ /g,"-"),base);

const iphoneNewRows = [
["iphone-14-128gb-physical-esim","iPhone 14 128GB",500000,"128GB","iPhone 14"],["iphone-14-256gb-physical-esim","iPhone 14 256GB",550000,"256GB","iPhone 14"],["iphone-14-512gb-physical-esim","iPhone 14 512GB",580000,"512GB","iPhone 14"],["iphone-14-pro-128gb-physical-esim","iPhone 14 Pro 128GB",700000,"128GB","iPhone 14 Pro"],["iphone-14-pro-256gb-physical-esim","iPhone 14 Pro 256GB",750000,"256GB","iPhone 14 Pro"],["iphone-14-pro-max-128gb-physical-esim","iPhone 14 Pro Max 128GB",780000,"128GB","iPhone 14 Pro Max"],["iphone-14-pro-max-256gb-physical-esim","iPhone 14 Pro Max 256GB",850000,"256GB","iPhone 14 Pro Max"],["iphone-15-128gb-physical-esim","iPhone 15 128GB",700000,"128GB","iPhone 15"],["iphone-15-256gb-physical-esim","iPhone 15 256GB",750000,"256GB","iPhone 15"],["iphone-15-plus-256gb-physical-esim","iPhone 15 Plus 256GB",780000,"256GB","iPhone 15 Plus"],["iphone-15-pro-128gb-physical-esim","iPhone 15 Pro 128GB",850000,"128GB","iPhone 15 Pro"],["iphone-15-pro-512gb-physical-esim","iPhone 15 Pro 512GB",950000,"512GB","iPhone 15 Pro"],["iphone-15-pro-max-256gb-physical-esim","iPhone 15 Pro Max 256GB",1000000,"256GB","iPhone 15 Pro Max"],["iphone-15-pro-max-512gb-physical-esim","iPhone 15 Pro Max 512GB",1150000,"512GB","iPhone 15 Pro Max"],["iphone-16-128gb-physical-esim","iPhone 16 128GB",950000,"128GB","iPhone 16"],["iphone-16-pro-max-256gb-physical-esim","iPhone 16 Pro Max 256GB",1250000,"256GB","iPhone 16 Pro Max"]
];
for (const [id,name,price,storage,base] of iphoneNewRows) add(id,name,"Apple","Phones",price,{Storage:storage,SIM:"Physical SIM + eSIM",Condition:"UK Used"},`UK-used ${base} with ${storage} storage and physical SIM plus eSIM support.`,base.toLowerCase().replace(/ /g,"-"),base);

add("iphone-17-pro-max-512gb-esim-unlocked","iPhone 17 Pro Max 512GB","Apple","Phones",1850000,{Storage:"512GB",SIM:"eSIM",Network:"Unlocked",Condition:"UK Used"},"UK-used unlocked iPhone 17 Pro Max with 512GB storage and eSIM support.","iphone-17-pro-max","iPhone 17 Pro Max");
for (const [color,price] of [["Orange",1200000],["Silver",1250000]]) add(`iphone-17-pro-max-256gb-locked-${color.toLowerCase()}`,`iPhone 17 Pro Max 256GB - ${color}`,"Apple","Phones",price,{Storage:"256GB",Color:color,Network:"Locked",Condition:"New"},`Brand-new iPhone 17 Pro Max with 256GB storage in ${color}. Network locked.`,"iphone-17-pro-max","iPhone 17 Pro Max");
add("iphone-17-pro-max-512gb-locked","iPhone 17 Pro Max 512GB","Apple","Phones",1350000,{Storage:"512GB",Network:"Locked",Condition:"New"},"Brand-new iPhone 17 Pro Max with 512GB storage. Network locked.","iphone-17-pro-max","iPhone 17 Pro Max");
add("iphone-16-128gb-teal-blue-active","iPhone 16 128GB - Teal/Blue","Apple","Phones",980000,{Storage:"128GB",Color:"Teal/Blue",SIM:"Physical SIM",Activation:"Active - 0 CC",Condition:"New"},"New iPhone 16 with 128GB storage, physical SIM support and active status.","iphone-16","iPhone 16");

const newRows = [
["iphone-16-128gb-blue-teal-non-active","iPhone 16 128GB - Blue/Teal",1100000,"128GB","Blue/Teal","iPhone 16"],["iphone-16-256gb-pink-non-active","iPhone 16 256GB - Pink",1200000,"256GB","Pink","iPhone 16"],["iphone-16-plus-128gb-black","iPhone 16 Plus 128GB - Black",1200000,"128GB","Black","iPhone 16 Plus"],["iphone-16-plus-128gb-blue","iPhone 16 Plus 128GB - Blue",1230000,"128GB","Blue","iPhone 16 Plus"],["iphone-16-plus-256gb-blue-pink","iPhone 16 Plus 256GB - Blue/Pink",1300000,"256GB","Blue/Pink","iPhone 16 Plus"],["iphone-17-pro-256gb-orange-silver","iPhone 17 Pro 256GB - Orange/Silver",1880000,"256GB","Orange/Silver","iPhone 17 Pro"],["iphone-17-pro-max-256gb-orange","iPhone 17 Pro Max 256GB - Orange",2000000,"256GB","Orange","iPhone 17 Pro Max"],["iphone-17-pro-max-256gb-silver","iPhone 17 Pro Max 256GB - Silver",2050000,"256GB","Silver","iPhone 17 Pro Max"],["iphone-17-pro-max-512gb-orange-blue","iPhone 17 Pro Max 512GB - Orange/Blue",2250000,"512GB","Orange/Blue","iPhone 17 Pro Max"],["iphone-17-pro-max-512gb-silver","iPhone 17 Pro Max 512GB - Silver",2280000,"512GB","Silver","iPhone 17 Pro Max"]
];
for (const [id,name,price,storage,color,base] of newRows) add(id,name,"Apple","Phones",price,{Storage:storage,Color:color,SIM:"Physical SIM + eSIM",Activation:"Non-active",Condition:"New"},`Brand-new non-active ${base} with ${storage} storage. Color: ${color}.`,base.toLowerCase().replace(/ /g,"-"),base);
add("iphone-air-256gb-blue-esim","iPhone Air 256GB - Blue","Apple","Phones",1320000,{Storage:"256GB",Color:"Blue",SIM:"eSIM Only",Condition:"New"},"Brand-new iPhone Air with 256GB storage, Blue finish and eSIM-only connectivity.","iphone-air","iPhone Air");

const ipadRows = [
["ipad-11th-gen-128gb-wifi-blue-silver","iPad 11th Generation 128GB WiFi - Blue/Silver",570000,{Storage:"128GB",Connectivity:"WiFi",Color:"Blue/Silver",Condition:"New",Activation:"Non-active"},"New non-active Apple iPad 11th Generation with 128GB storage and WiFi connectivity."],["ipad-11th-gen-128gb-wifi-pink","iPad 11th Generation 128GB WiFi - Pink",580000,{Storage:"128GB",Connectivity:"WiFi",Color:"Pink",Condition:"New",Activation:"Non-active"},"New non-active Apple iPad 11th Generation with 128GB storage and WiFi connectivity in Pink."],["ipad-11th-gen-256gb-wifi","iPad 11th Generation 256GB WiFi",750000,{Storage:"256GB",Connectivity:"WiFi",Condition:"New",Activation:"Non-active"},"New non-active Apple iPad 11th Generation with 256GB storage and WiFi connectivity."]
];
for (const [id,name,price,specs,desc] of ipadRows) add(id,name,"Apple","Tablets",price,specs,desc,"ipad-11th-gen","iPad 11th Generation");

const samsung = [["s10","S10",128,250000],["s21","S21",128,280000],["s21","S21",256,300000],["s21-plus","S21+",128,320000],["s21-ultra","S21 Ultra",256,400000],["s22","S22",128,330000],["s22","S22",256,370000],["s22-ultra","S22 Ultra",128,500000],["s22-ultra","S22 Ultra",256,550000],["s23","S23",128,450000],["s23","S23",256,480000],["s24","S24",128,570000],["fold-3","Z Fold 3",256,550000],["fold-4","Z Fold 4",256,650000],["fold-4","Z Fold 4",512,680000],["fold-6","Z Fold 6",512,1020000]];
for (const [group,model,storage,price] of samsung) { const condition=model=== "Z Fold 6"?"Open Box":"UK Used"; const base=`Samsung Galaxy ${model}`; add(`samsung-${group}-${storage}gb`,`${base} ${storage}GB`,"Samsung","Phones",price,{Storage:`${storage}GB`,Condition:condition},`${condition} ${base} with ${storage}GB storage.`,`samsung-${group}`,base); }

const pixel = [["5a",128,250000],["7a",128,300000],["7-pro",128,420000],["7-pro",256,450000],["8",128,450000],["8-pro",128,550000],["9",128,650000],["9-pro-xl",128,780000]];
const pixelNames={"5a":"Google Pixel 5a","7a":"Google Pixel 7a","7-pro":"Google Pixel 7 Pro",8:"Google Pixel 8","8-pro":"Google Pixel 8 Pro",9:"Google Pixel 9","9-pro-xl":"Google Pixel 9 Pro XL"};
for (const [model,storage,price] of pixel) { const base=pixelNames[model]; add(`google-pixel-${model}-${storage}gb`,`${base} ${storage}GB`,"Google","Phones",price,{Storage:`${storage}GB`,Condition:"UK Used"},`${base} with ${storage}GB storage.`,`google-pixel-${model}`,base); }

const laptops = [
["dell-3180-3190-pentium-4gb-128gb","Dell Latitude 3180/3190 Pentium 4GB 128GB","Dell",150000,{Processor:"Intel Pentium",RAM:"4GB",Storage:"128GB",Condition:"UK Used",Accessories:"Charger Included"}],["hp-elitebook-folio-9480m-8gb-500gb","HP EliteBook Folio 9480m 8GB 500GB","HP",230000,{RAM:"8GB",Storage:"500GB HDD",Condition:"UK Used",Accessories:"Charger Included"}],["hp-elitebook-840-g1-g2-i5-8gb-500gb","HP EliteBook 840 G1/G2 Core i5 8GB 500GB","HP",230000,{Processor:"Intel Core i5 5th Gen",RAM:"8GB",Storage:"500GB HDD",Display:"Non-touch",Condition:"UK Used",Accessories:"Charger Included"}],["hp-elitebook-840-g1-g2-i7-8gb-500gb","HP EliteBook 840 G1/G2 Core i7 8GB 500GB","HP",240000,{Processor:"Intel Core i7 5th Gen",RAM:"8GB",Storage:"500GB HDD",Display:"Non-touch",Condition:"UK Used",Accessories:"Charger Included"}],["hp-elitebook-840-g3-i5-8gb-256gb","HP EliteBook 840 G3 Core i5 8GB 256GB","HP",280000,{Processor:"Intel Core i5 6th Gen",RAM:"8GB",Storage:"256GB SSD",Display:"Non-touch",Condition:"UK Used",Accessories:"Charger Included"}],["hp-elitebook-840-g3-i5-touch-8gb-256gb","HP EliteBook 840 G3 Core i5 Touch 8GB 256GB","HP",310000,{Processor:"Intel Core i5 6th Gen",RAM:"8GB",Storage:"256GB SSD",Display:"Touchscreen",Condition:"UK Used",Accessories:"Charger Included"}],["hp-elitebook-840-g5-g6-i5-8gb-256gb","HP EliteBook 840 G5/G6 Core i5 8GB 256GB","HP",330000,{Processor:"Intel Core i5 7th Gen",RAM:"8GB",Storage:"256GB SSD",Display:"Non-touch",Condition:"UK Used",Accessories:"Charger Included"}],["hp-elitebook-830-g6-i5-8gb-256gb-touch","HP EliteBook 830 G6 Core i5 8GB 256GB Touch","HP",350000,{Processor:"Intel Core i5",RAM:"8GB",Storage:"256GB SSD",Display:"Touchscreen",Condition:"UK Used",Accessories:"Charger Included"}],["hp-elitebook-840-g5-g6-i5-touch-8gb-256gb","HP EliteBook 840 G5/G6 Core i5 Touch 8GB 256GB","HP",380000,{Processor:"Intel Core i5 7th Gen",RAM:"8GB",Storage:"256GB SSD",Display:"Touchscreen",Condition:"UK Used",Accessories:"Charger Included"}],["hp-elitebook-1030-g2-i5-8gb-256gb","HP EliteBook 1030 G2 Core i5 8GB 256GB Touch","HP",330000,{Processor:"Intel Core i5",RAM:"8GB",Storage:"256GB SSD",Display:"Touchscreen",Condition:"UK Used",Accessories:"Charger Included"}],["hp-elitebook-1030-g3-i7-16gb-512gb","HP EliteBook 1030 G3 x360 Core i7 16GB 512GB","HP",580000,{Processor:"Intel Core i7 8th Gen",RAM:"16GB",Storage:"512GB SSD",Display:"x360 Convertible",Condition:"UK Used",Accessories:"Charger Included"}],["hp-elitebook-1030-g4-i5-16gb-256gb","HP EliteBook 1030 G4 x360 Core i5 16GB 256GB","HP",520000,{Processor:"Intel Core i5",RAM:"16GB",Storage:"256GB SSD",Display:"Touchscreen x360",Condition:"UK Used",Accessories:"Charger Included"}]
];
for (const [id,name,brand,price,specs] of laptops) add(id,name,brand,"Laptops",price,specs,`UK-used ${name}. Charger included.`,id.replace(/-[^-]+$/,""),name);

const macs = [
["macbook-pro-2016-i5-13-16gb-256gb","MacBook Pro 2016 13-inch Core i5 16GB 256GB",630000,{Processor:"Intel Core i5",RAM:"16GB",Storage:"256GB SSD",Display:"13-inch",Feature:"Touch Bar",Condition:"UK Used"}],["macbook-pro-2019-i5-13-8gb-128gb","MacBook Pro 2019 13-inch Core i5 8GB 128GB",650000,{Processor:"Intel Core i5",RAM:"8GB",Storage:"128GB SSD",Display:"13-inch",Feature:"Touch Bar",Condition:"UK Used"}],["macbook-pro-m1-16gb-256gb-mdm","MacBook Pro M1 16GB 256GB MDM Bypass",750000,{Processor:"Apple M1",RAM:"16GB",Storage:"256GB SSD",Condition:"UK Used",Management:"MDM Bypass"}],["macbook-air-m1-8gb-256gb","MacBook Air M1 8GB 256GB",680000,{Processor:"Apple M1",RAM:"8GB",Storage:"256GB SSD",Condition:"UK Used"}],["macbook-pro-2016-i7-16gb-256gb","MacBook Pro 2016 15/16-inch Core i7 16GB 256GB",630000,{Processor:"Intel Core i7",RAM:"16GB",Storage:"256GB SSD",Display:"15/16-inch",Condition:"UK Used - Pristine"}],["macbook-pro-2016-i7-16gb-1tb","MacBook Pro 2016 15/16-inch Core i7 16GB 1TB",650000,{Processor:"Intel Core i7",RAM:"16GB",Storage:"1TB SSD",Display:"15/16-inch",Condition:"UK Used - Pristine"}],["macbook-pro-2017-i7-16gb-256gb","MacBook Pro 2017 15/16-inch Core i7 16GB 256GB",670000,{Processor:"Intel Core i7",RAM:"16GB",Storage:"256GB SSD",Display:"15/16-inch",Condition:"UK Used - Pristine"}],["macbook-pro-2021-14-m1-pro-16gb-512gb","MacBook Pro 2021 14-inch M1 Pro 16GB 512GB",1350000,{Processor:"Apple M1 Pro",RAM:"16GB",Storage:"512GB SSD",Display:"14-inch",Condition:"UK Used - Pristine"}],["macbook-pro-2021-14-m1-pro-32gb-1tb","MacBook Pro 2021 14-inch M1 Pro 32GB 1TB",1550000,{Processor:"Apple M1 Pro",RAM:"32GB",Storage:"1TB SSD",Display:"14-inch",Condition:"UK Used - Pristine"}],["macbook-pro-2021-16-m1-pro-16gb-512gb","MacBook Pro 2021 16-inch M1 Pro 16GB 512GB",1370000,{Processor:"Apple M1 Pro",RAM:"16GB",Storage:"512GB SSD",Display:"16-inch",Condition:"UK Used - Pristine"}],["macbook-pro-2021-16-m1-pro-16gb-1tb","MacBook Pro 2021 16-inch M1 Pro 16GB 1TB",1450000,{Processor:"Apple M1 Pro",RAM:"16GB",Storage:"1TB SSD",Display:"16-inch",Condition:"UK Used - Pristine"}],["macbook-pro-2021-16-m1-pro-32gb-512gb","MacBook Pro 2021 16-inch M1 Pro 32GB 512GB",1450000,{Processor:"Apple M1 Pro",RAM:"32GB",Storage:"512GB SSD",Display:"16-inch",Condition:"UK Used - Pristine"}],["macbook-pro-2021-16-m1-pro-32gb-1tb","MacBook Pro 2021 16-inch M1 Pro 32GB 1TB",1550000,{Processor:"Apple M1 Pro",RAM:"32GB",Storage:"1TB SSD",Display:"16-inch",Condition:"UK Used - Pristine"}]
];
for (const [id,name,price,specs] of macs) add(id,name,"Apple","Laptops",price,specs,`${specs.Condition||"UK Used"} ${name}.`,id.replace(/-[^-]+$/,""),name);

const watches = [["se-2-lte-44mm","Apple Watch SE 2 LTE 44mm",240000,"SE 2nd Generation","LTE","44mm"],["se-1-lte-44mm","Apple Watch SE 1 LTE 44mm",200000,"SE 1st Generation","LTE","44mm"],["series-5-lte-44mm","Apple Watch Series 5 LTE 44mm",180000,"Series 5","LTE","44mm"],["series-6-lte-44mm","Apple Watch Series 6 LTE 44mm",250000,"Series 6","LTE","44mm"],["series-8-gps-45mm","Apple Watch Series 8 GPS 45mm",330000,"Series 8","GPS","45mm"],["series-9-lte-45mm","Apple Watch Series 9 LTE 45mm",420000,"Series 9","LTE","45mm"],["ultra-1-lte-45mm","Apple Watch Ultra 1 LTE 45mm",480000,"Watch Ultra 1","LTE","45mm"]];
for (const [slug,name,price,series,connectivity,size] of watches) add(`apple-watch-${slug}`,name,"Apple","Smartwatches",price,{Series:series,Connectivity:connectivity,Size:size},`${name} with ${connectivity} connectivity and ${size} case.`,`apple-watch-${slug.replace(/-[^-]+-[^-]+$/,"")}`,name.split(" ").slice(0,2).join(" "));

function normalizedId(value) {
  let id=String(value||"").toLowerCase().trim();
  if(id.startsWith("apple-")) id=id.slice(6);
  return id.replace(/[^a-z0-9]/g,"");
}
function semAlnum(value) { return String(value||"").toLowerCase().replace(/[^a-z0-9]/g,""); }
function semanticKey(product) {
  const specs=product?.specs||{};
  return [product?.brand,product?.name,product?.variantGroupId,specs.Storage,specs.Color].map(semAlnum).join("|");
}
function missing(value) { return value == null || value === "" || value === 0 || value === false; }
function fillMissing(target, incoming) {
  let changed=false;
  for (const [field,value] of Object.entries(incoming)) {
    if (value == null) continue;
    if (field === "specs" && value && typeof value === "object") {
      if (!target.specs || typeof target.specs !== "object") target.specs={};
      for (const [key,nested] of Object.entries(value)) {
        if (nested == null) continue;
        if (target.specs[key] == null || target.specs[key] === "" || target.specs[key] === 0 || target.specs[key] === false) {
          target.specs[key]=nested; changed=true;
        }
      }
    } else if (missing(target[field]) && field !== "specs") {
      target[field]=value; changed=true;
    }
  }
  return changed;
}

const existing = fs.existsSync(catalogPath) ? JSON.parse(fs.readFileSync(catalogPath,"utf8")) : [];
if (!Array.isArray(existing)) throw new Error("server/products.json must contain a JSON array");

fs.mkdirSync(serverDir,{recursive:true});
const stamp=new Date().toISOString().replace(/[-:T]/g,"").replace(/\..*$/,"-").replace(/-$/,"-");
const backupPath=path.join(serverDir,`products.import-backup-${stamp}${String(Date.now()).slice(-3)}.json`);
fs.writeFileSync(backupPath,JSON.stringify(existing,null,2)+"\n","utf8");

const merged=[];
const byId=new Map();
const bySemantic=new Map();
for (const product of existing) {
  const pid=normalizedId(product.id);
  const key=semanticKey(product);
  let match=byId.get(pid)||bySemantic.get(key);
  if (!match) {
    merged.push(product); byId.set(pid,product); bySemantic.set(key,product);
  } else {
    fillMissing(match,product);
  }
}

let added=0, updated=0;
for (const incoming of products) {
  const pid=normalizedId(incoming.id);
  const key=semanticKey(incoming);
  let match=byId.get(pid)||bySemantic.get(key);
  if (match) {
    if (fillMissing(match,incoming)) updated++;
  } else {
    merged.push(incoming); byId.set(pid,incoming); bySemantic.set(key,incoming); added++;
  }
}

const duplicateIdKeys=new Map();
const duplicateSemanticKeys=new Map();
for (const product of merged) {
  const pid=normalizedId(product.id);
  const key=semanticKey(product);
  if (duplicateIdKeys.has(pid)) duplicateIdKeys.set(pid,duplicateIdKeys.get(pid)+1); else duplicateIdKeys.set(pid,1);
  if (duplicateSemanticKeys.has(key)) duplicateSemanticKeys.set(key,duplicateSemanticKeys.get(key)+1); else duplicateSemanticKeys.set(key,1);
}
const duplicateIds=[...duplicateIdKeys.values()].filter(count=>count>1).reduce((a,b)=>a+b-1,0);
const duplicateKeys=[...duplicateSemanticKeys.values()].filter(count=>count>1).reduce((a,b)=>a+b-1,0);
if (duplicateIds || duplicateKeys) throw new Error(`Duplicate catalog keys remain: IDs=${duplicateIds}, semantic=${duplicateKeys}`);

fs.writeFileSync(catalogPath,JSON.stringify(merged,null,2)+"\n","utf8");
const published=merged.filter(product=>product.isDraft!==true&&Number(product.price)>0).length;
console.log(JSON.stringify({existing:existing.length,incoming:products.length,added,updated,final:merged.length,published,duplicateIds,duplicateSemanticKeys:duplicateKeys,backup:path.basename(backupPath)},null,2));
