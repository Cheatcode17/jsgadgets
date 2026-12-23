import json
import shutil
from pathlib import Path
from datetime import datetime

catalog_path = Path("server/products.json")
backup_path = Path("server") / f"products.import-backup-{datetime.now().strftime('%Y%m%d-%H%M%S')}.json"

products = []

def add(pid, name, brand, category, price, specs, description, group, base):
    products.append({
        "id": pid,
        "name": name,
        "brand": brand,
        "category": category,
        "price": price,
        "originalPrice": price,
        "image": "/placeholder.svg",
        "rating": 0,
        "reviews": 0,
        "specs": specs,
        "description": description,
        "inStock": True,
        "isDraft": False,
        "variantGroupId": group,
        "variantBaseName": base,
    })

# UK-used iPhones
iphone_rows = [
("iphone-7-32gb","iPhone 7 32GB",85000,"32GB","iPhone 7"),
("iphone-xr-64gb","iPhone XR 64GB",205000,"64GB","iPhone XR"),
("iphone-xr-128gb","iPhone XR 128GB",250000,"128GB","iPhone XR"),
("iphone-11-64gb","iPhone 11 64GB",250000,"64GB","iPhone 11"),
("iphone-11-128gb","iPhone 11 128GB",290000,"128GB","iPhone 11"),
("iphone-11-pro-64gb","iPhone 11 Pro 64GB",320000,"64GB","iPhone 11 Pro"),
("iphone-11-pro-256gb","iPhone 11 Pro 256GB",350000,"256GB","iPhone 11 Pro"),
("iphone-11-pro-max-64gb","iPhone 11 Pro Max 64GB",350000,"64GB","iPhone 11 Pro Max"),
("iphone-11-pro-max-256gb","iPhone 11 Pro Max 256GB",400000,"256GB","iPhone 11 Pro Max"),
("iphone-12-64gb","iPhone 12 64GB",290000,"64GB","iPhone 12"),
("iphone-12-128gb","iPhone 12 128GB",350000,"128GB","iPhone 12"),
("iphone-12-pro-128gb","iPhone 12 Pro 128GB",400000,"128GB","iPhone 12 Pro"),
("iphone-12-pro-256gb","iPhone 12 Pro 256GB",450000,"256GB","iPhone 12 Pro"),
("iphone-12-pro-max-128gb","iPhone 12 Pro Max 128GB",470000,"128GB","iPhone 12 Pro Max"),
("iphone-12-pro-max-256gb","iPhone 12 Pro Max 256GB",530000,"256GB","iPhone 12 Pro Max"),
("iphone-13-128gb","iPhone 13 128GB",420000,"128GB","iPhone 13"),
("iphone-13-256gb","iPhone 13 256GB",470000,"256GB","iPhone 13"),
("iphone-13-pro-128gb","iPhone 13 Pro 128GB",520000,"128GB","iPhone 13 Pro"),
("iphone-13-pro-256gb","iPhone 13 Pro 256GB",570000,"256GB","iPhone 13 Pro"),
]
for pid,name,price,storage,base in iphone_rows:
    add(pid,name,"Apple","Phones",price,{"Storage":storage,"Condition":"UK Used"},f"UK-used {base} with {storage} storage.",base.lower().replace(" ","-"),base)

rows = [
("iphone-14-128gb-physical-esim","iPhone 14 128GB",500000,"128GB","iPhone 14"),
("iphone-14-256gb-physical-esim","iPhone 14 256GB",550000,"256GB","iPhone 14"),
("iphone-14-512gb-physical-esim","iPhone 14 512GB",580000,"512GB","iPhone 14"),
("iphone-14-pro-128gb-physical-esim","iPhone 14 Pro 128GB",700000,"128GB","iPhone 14 Pro"),
("iphone-14-pro-256gb-physical-esim","iPhone 14 Pro 256GB",750000,"256GB","iPhone 14 Pro"),
("iphone-14-pro-max-128gb-physical-esim","iPhone 14 Pro Max 128GB",780000,"128GB","iPhone 14 Pro Max"),
("iphone-14-pro-max-256gb-physical-esim","iPhone 14 Pro Max 256GB",850000,"256GB","iPhone 14 Pro Max"),
("iphone-15-128gb-physical-esim","iPhone 15 128GB",700000,"128GB","iPhone 15"),
("iphone-15-256gb-physical-esim","iPhone 15 256GB",750000,"256GB","iPhone 15"),
("iphone-15-plus-256gb-physical-esim","iPhone 15 Plus 256GB",780000,"256GB","iPhone 15 Plus"),
("iphone-15-pro-128gb-physical-esim","iPhone 15 Pro 128GB",850000,"128GB","iPhone 15 Pro"),
("iphone-15-pro-512gb-physical-esim","iPhone 15 Pro 512GB",950000,"512GB","iPhone 15 Pro"),
("iphone-15-pro-max-256gb-physical-esim","iPhone 15 Pro Max 256GB",1000000,"256GB","iPhone 15 Pro Max"),
("iphone-15-pro-max-512gb-physical-esim","iPhone 15 Pro Max 512GB",1150000,"512GB","iPhone 15 Pro Max"),
("iphone-16-128gb-physical-esim","iPhone 16 128GB",950000,"128GB","iPhone 16"),
("iphone-16-pro-max-256gb-physical-esim","iPhone 16 Pro Max 256GB",1250000,"256GB","iPhone 16 Pro Max"),
]
for pid,name,price,storage,base in rows:
    add(pid,name,"Apple","Phones",price,{"Storage":storage,"SIM":"Physical SIM + eSIM","Condition":"UK Used"},f"UK-used {base} with {storage} storage and physical SIM plus eSIM support.",base.lower().replace(" ","-"),base)

add("iphone-17-pro-max-512gb-esim-unlocked","iPhone 17 Pro Max 512GB","Apple","Phones",1850000,{"Storage":"512GB","SIM":"eSIM","Network":"Unlocked","Condition":"UK Used"},"UK-used unlocked iPhone 17 Pro Max with 512GB storage and eSIM support.","iphone-17-pro-max","iPhone 17 Pro Max")

for color,price in [("Orange",1200000),("Silver",1250000)]:
    add(f"iphone-17-pro-max-256gb-locked-{color.lower()}",f"iPhone 17 Pro Max 256GB - {color}","Apple","Phones",price,{"Storage":"256GB","Color":color,"Network":"Locked","Condition":"New"},f"Brand-new iPhone 17 Pro Max with 256GB storage in {color}. Network locked.","iphone-17-pro-max","iPhone 17 Pro Max")
add("iphone-17-pro-max-512gb-locked","iPhone 17 Pro Max 512GB","Apple","Phones",1350000,{"Storage":"512GB","Network":"Locked","Condition":"New"},"Brand-new iPhone 17 Pro Max with 512GB storage. Network locked.","iphone-17-pro-max","iPhone 17 Pro Max")

add("iphone-16-128gb-teal-blue-active","iPhone 16 128GB - Teal/Blue","Apple","Phones",980000,{"Storage":"128GB","Color":"Teal/Blue","SIM":"Physical SIM","Activation":"Active - 0 CC","Condition":"New"},"New iPhone 16 with 128GB storage, physical SIM support and active status.","iphone-16","iPhone 16")
new_rows = [
("iphone-16-128gb-blue-teal-non-active","iPhone 16 128GB - Blue/Teal",1100000,"128GB","Blue/Teal","iPhone 16"),
("iphone-16-256gb-pink-non-active","iPhone 16 256GB - Pink",1200000,"256GB","Pink","iPhone 16"),
("iphone-16-plus-128gb-black","iPhone 16 Plus 128GB - Black",1200000,"128GB","Black","iPhone 16 Plus"),
("iphone-16-plus-128gb-blue","iPhone 16 Plus 128GB - Blue",1230000,"128GB","Blue","iPhone 16 Plus"),
("iphone-16-plus-256gb-blue-pink","iPhone 16 Plus 256GB - Blue/Pink",1300000,"256GB","Blue/Pink","iPhone 16 Plus"),
("iphone-17-pro-256gb-orange-silver","iPhone 17 Pro 256GB - Orange/Silver",1880000,"256GB","Orange/Silver","iPhone 17 Pro"),
("iphone-17-pro-max-256gb-orange","iPhone 17 Pro Max 256GB - Orange",2000000,"256GB","Orange","iPhone 17 Pro Max"),
("iphone-17-pro-max-256gb-silver","iPhone 17 Pro Max 256GB - Silver",2050000,"256GB","Silver","iPhone 17 Pro Max"),
("iphone-17-pro-max-512gb-orange-blue","iPhone 17 Pro Max 512GB - Orange/Blue",2250000,"512GB","Orange/Blue","iPhone 17 Pro Max"),
("iphone-17-pro-max-512gb-silver","iPhone 17 Pro Max 512GB - Silver",2280000,"512GB","Silver","iPhone 17 Pro Max"),
]
for pid,name,price,storage,color,base in new_rows:
    add(pid,name,"Apple","Phones",price,{"Storage":storage,"Color":color,"SIM":"Physical SIM + eSIM","Activation":"Non-active","Condition":"New"},f"Brand-new non-active {base} with {storage} storage. Color: {color}.",base.lower().replace(" ","-"),base)
add("iphone-air-256gb-blue-esim","iPhone Air 256GB - Blue","Apple","Phones",1320000,{"Storage":"256GB","Color":"Blue","SIM":"eSIM Only","Condition":"New"},"Brand-new iPhone Air with 256GB storage, Blue finish and eSIM-only connectivity.","iphone-air","iPhone Air")

# iPads
ipad_rows = [
("ipad-11th-gen-128gb-wifi-blue-silver","iPad 11th Generation 128GB WiFi - Blue/Silver",570000,{"Storage":"128GB","Connectivity":"WiFi","Color":"Blue/Silver","Condition":"New","Activation":"Non-active"},"New non-active Apple iPad 11th Generation with 128GB storage and WiFi connectivity."),
("ipad-11th-gen-128gb-wifi-pink","iPad 11th Generation 128GB WiFi - Pink",580000,{"Storage":"128GB","Connectivity":"WiFi","Color":"Pink","Condition":"New","Activation":"Non-active"},"New non-active Apple iPad 11th Generation with 128GB storage and WiFi connectivity in Pink."),
("ipad-11th-gen-256gb-wifi","iPad 11th Generation 256GB WiFi",750000,{"Storage":"256GB","Connectivity":"WiFi","Condition":"New","Activation":"Non-active"},"New non-active Apple iPad 11th Generation with 256GB storage and WiFi connectivity."),
]
for pid,name,price,specs,desc in ipad_rows:
    add(pid,name,"Apple","Tablets",price,specs,desc,"ipad-11th-gen","iPad 11th Generation")

# Samsung
samsung = [
("s10","S10",128,250000),("s21","S21",128,280000),("s21","S21",256,300000),("s21-plus","S21+",128,320000),("s21-ultra","S21 Ultra",256,400000),("s22","S22",128,330000),("s22","S22",256,370000),("s22-ultra","S22 Ultra",128,500000),("s22-ultra","S22 Ultra",256,550000),("s23","S23",128,450000),("s23","S23",256,480000),("s24","S24",128,570000),("fold-3","Z Fold 3",256,550000),("fold-4","Z Fold 4",256,650000),("fold-4","Z Fold 4",512,680000),("fold-6","Z Fold 6",512,1020000),
]
for group,model,storage,price in samsung:
    condition = "Open Box" if model == "Z Fold 6" else "UK Used"
    base = f"Samsung Galaxy {model}"
    add(f"samsung-{group}-{storage}gb",f"{base} {storage}GB","Samsung","Phones",price,{"Storage":f"{storage}GB","Condition":condition},f"{condition} {base} with {storage}GB storage.",f"samsung-{group}",base)

# Google Pixel
pixel = [
("5a",128,250000),("7a",128,300000),("7-pro",128,420000),("7-pro",256,450000),("8",128,450000),("8-pro",128,550000),("9",128,650000),("9-pro-xl",128,780000),
]
pixel_names = {"5a":"Google Pixel 5a","7a":"Google Pixel 7a","7-pro":"Google Pixel 7 Pro","8":"Google Pixel 8","8-pro":"Google Pixel 8 Pro","9":"Google Pixel 9","9-pro-xl":"Google Pixel 9 Pro XL"}
for model,storage,price in pixel:
    base = pixel_names[model]
    add(f"google-pixel-{model}-{storage}gb",f"{base} {storage}GB","Google","Phones",price,{"Storage":f"{storage}GB","Condition":"UK Used"},f"{base} with {storage}GB storage.",f"google-pixel-{model}",base)

# Laptops
laptops = [
("dell-3180-3190-pentium-4gb-128gb","Dell Latitude 3180/3190 Pentium 4GB 128GB","Dell",150000,{"Processor":"Intel Pentium","RAM":"4GB","Storage":"128GB","Condition":"UK Used","Accessories":"Charger Included"}),
("hp-elitebook-folio-9480m-8gb-500gb","HP EliteBook Folio 9480m 8GB 500GB","HP",230000,{"RAM":"8GB","Storage":"500GB HDD","Condition":"UK Used","Accessories":"Charger Included"}),
("hp-elitebook-840-g1-g2-i5-8gb-500gb","HP EliteBook 840 G1/G2 Core i5 8GB 500GB","HP",230000,{"Processor":"Intel Core i5 5th Gen","RAM":"8GB","Storage":"500GB HDD","Display":"Non-touch","Condition":"UK Used","Accessories":"Charger Included"}),
("hp-elitebook-840-g1-g2-i7-8gb-500gb","HP EliteBook 840 G1/G2 Core i7 8GB 500GB","HP",240000,{"Processor":"Intel Core i7 5th Gen","RAM":"8GB","Storage":"500GB HDD","Display":"Non-touch","Condition":"UK Used","Accessories":"Charger Included"}),
("hp-elitebook-840-g3-i5-8gb-256gb","HP EliteBook 840 G3 Core i5 8GB 256GB","HP",280000,{"Processor":"Intel Core i5 6th Gen","RAM":"8GB","Storage":"256GB SSD","Display":"Non-touch","Condition":"UK Used","Accessories":"Charger Included"}),
("hp-elitebook-840-g3-i5-touch-8gb-256gb","HP EliteBook 840 G3 Core i5 Touch 8GB 256GB","HP",310000,{"Processor":"Intel Core i5 6th Gen","RAM":"8GB","Storage":"256GB SSD","Display":"Touchscreen","Condition":"UK Used","Accessories":"Charger Included"}),
("hp-elitebook-840-g5-g6-i5-8gb-256gb","HP EliteBook 840 G5/G6 Core i5 8GB 256GB","HP",330000,{"Processor":"Intel Core i5 7th Gen","RAM":"8GB","Storage":"256GB SSD","Display":"Non-touch","Condition":"UK Used","Accessories":"Charger Included"}),
("hp-elitebook-830-g6-i5-8gb-256gb-touch","HP EliteBook 830 G6 Core i5 8GB 256GB Touch","HP",350000,{"Processor":"Intel Core i5","RAM":"8GB","Storage":"256GB SSD","Display":"Touchscreen","Condition":"UK Used","Accessories":"Charger Included"}),
("hp-elitebook-840-g5-g6-i5-touch-8gb-256gb","HP EliteBook 840 G5/G6 Core i5 Touch 8GB 256GB","HP",380000,{"Processor":"Intel Core i5 7th Gen","RAM":"8GB","Storage":"256GB SSD","Display":"Touchscreen","Condition":"UK Used","Accessories":"Charger Included"}),
("hp-elitebook-1030-g2-i5-8gb-256gb","HP EliteBook 1030 G2 Core i5 8GB 256GB Touch","HP",330000,{"Processor":"Intel Core i5","RAM":"8GB","Storage":"256GB SSD","Display":"Touchscreen","Condition":"UK Used","Accessories":"Charger Included"}),
("hp-elitebook-1030-g3-i7-16gb-512gb","HP EliteBook 1030 G3 x360 Core i7 16GB 512GB","HP",580000,{"Processor":"Intel Core i7 8th Gen","RAM":"16GB","Storage":"512GB SSD","Display":"x360 Convertible","Condition":"UK Used","Accessories":"Charger Included"}),
("hp-elitebook-1030-g4-i5-16gb-256gb","HP EliteBook 1030 G4 x360 Core i5 16GB 256GB","HP",520000,{"Processor":"Intel Core i5","RAM":"16GB","Storage":"256GB SSD","Display":"Touchscreen x360","Condition":"UK Used","Accessories":"Charger Included"}),
]
for pid,name,brand,price,specs in laptops:
    base = name
    add(pid,name,brand,"Laptops",price,specs,f"UK-used {name}. Charger included.",pid.rsplit("-",1)[0],base)

# MacBooks
macs = [
("macbook-pro-2016-i5-13-16gb-256gb","MacBook Pro 2016 13-inch Core i5 16GB 256GB",630000,{"Processor":"Intel Core i5","RAM":"16GB","Storage":"256GB SSD","Display":"13-inch","Feature":"Touch Bar","Condition":"UK Used"}),
("macbook-pro-2019-i5-13-8gb-128gb","MacBook Pro 2019 13-inch Core i5 8GB 128GB",650000,{"Processor":"Intel Core i5","RAM":"8GB","Storage":"128GB SSD","Display":"13-inch","Feature":"Touch Bar","Condition":"UK Used"}),
("macbook-pro-m1-16gb-256gb-mdm","MacBook Pro M1 16GB 256GB MDM Bypass",750000,{"Processor":"Apple M1","RAM":"16GB","Storage":"256GB SSD","Condition":"UK Used","Management":"MDM Bypass"}),
("macbook-air-m1-8gb-256gb","MacBook Air M1 8GB 256GB",680000,{"Processor":"Apple M1","RAM":"8GB","Storage":"256GB SSD","Condition":"UK Used"}),
("macbook-pro-2016-i7-16gb-256gb","MacBook Pro 2016 15/16-inch Core i7 16GB 256GB",630000,{"Processor":"Intel Core i7","RAM":"16GB","Storage":"256GB SSD","Display":"15/16-inch","Condition":"UK Used - Pristine"}),
("macbook-pro-2016-i7-16gb-1tb","MacBook Pro 2016 15/16-inch Core i7 16GB 1TB",650000,{"Processor":"Intel Core i7","RAM":"16GB","Storage":"1TB SSD","Display":"15/16-inch","Condition":"UK Used - Pristine"}),
("macbook-pro-2017-i7-16gb-256gb","MacBook Pro 2017 15/16-inch Core i7 16GB 256GB",670000,{"Processor":"Intel Core i7","RAM":"16GB","Storage":"256GB SSD","Display":"15/16-inch","Condition":"UK Used - Pristine"}),
("macbook-pro-2021-14-m1-pro-16gb-512gb","MacBook Pro 2021 14-inch M1 Pro 16GB 512GB",1350000,{"Processor":"Apple M1 Pro","RAM":"16GB","Storage":"512GB SSD","Display":"14-inch","Condition":"UK Used - Pristine"}),
("macbook-pro-2021-14-m1-pro-32gb-1tb","MacBook Pro 2021 14-inch M1 Pro 32GB 1TB",1550000,{"Processor":"Apple M1 Pro","RAM":"32GB","Storage":"1TB SSD","Display":"14-inch","Condition":"UK Used - Pristine"}),
("macbook-pro-2021-16-m1-pro-16gb-512gb","MacBook Pro 2021 16-inch M1 Pro 16GB 512GB",1370000,{"Processor":"Apple M1 Pro","RAM":"16GB","Storage":"512GB SSD","Display":"16-inch","Condition":"UK Used - Pristine"}),
("macbook-pro-2021-16-m1-pro-16gb-1tb","MacBook Pro 2021 16-inch M1 Pro 16GB 1TB",1450000,{"Processor":"Apple M1 Pro","RAM":"16GB","Storage":"1TB SSD","Display":"16-inch","Condition":"UK Used - Pristine"}),
("macbook-pro-2021-16-m1-pro-32gb-512gb","MacBook Pro 2021 16-inch M1 Pro 32GB 512GB",1450000,{"Processor":"Apple M1 Pro","RAM":"32GB","Storage":"512GB SSD","Display":"16-inch","Condition":"UK Used - Pristine"}),
("macbook-pro-2021-16-m1-pro-32gb-1tb","MacBook Pro 2021 16-inch M1 Pro 32GB 1TB",1550000,{"Processor":"Apple M1 Pro","RAM":"32GB","Storage":"1TB SSD","Display":"16-inch","Condition":"UK Used - Pristine"}),
]
for pid,name,price,specs in macs:
    base = name
    add(pid,name,"Apple","Laptops",price,specs,f"{specs.get('Condition','UK Used')} {name}.",pid.rsplit("-",1)[0],base)

# Apple Watches
watches = [
("se-2-lte-44mm","Apple Watch SE 2 LTE 44mm",240000,"SE 2nd Generation","LTE","44mm"),
("se-1-lte-44mm","Apple Watch SE 1 LTE 44mm",200000,"SE 1st Generation","LTE","44mm"),
("series-5-lte-44mm","Apple Watch Series 5 LTE 44mm",180000,"Series 5","LTE","44mm"),
("series-6-lte-44mm","Apple Watch Series 6 LTE 44mm",250000,"Series 6","LTE","44mm"),
("series-8-gps-45mm","Apple Watch Series 8 GPS 45mm",330000,"Series 8","GPS","45mm"),
("series-9-lte-45mm","Apple Watch Series 9 LTE 45mm",420000,"Series 9","LTE","45mm"),
("ultra-1-lte-45mm","Apple Watch Ultra 1 LTE 45mm",480000,"Watch Ultra 1","LTE","45mm"),
]
for slug,name,price,series,connectivity,size in watches:
    add(f"apple-watch-{slug}",name,"Apple","Smartwatches",price,{"Series":series,"Connectivity":connectivity,"Size":size},f"{name} with {connectivity} connectivity and {size} case.",f"apple-watch-{slug.rsplit('-',2)[0]}",name.rsplit(" ",2)[0])

# Merge and deduplicate.
def normalized_id(value):
    value = str(value).lower().strip()
    if value.startswith("apple-"):
        value = value[6:]
    return "".join(ch for ch in value if ch.isalnum())

def semantic_key(product):
    name = "".join(ch for ch in str(product.get("name", "")).lower() if ch.isalnum())
    brand = "".join(ch for ch in str(product.get("brand", "")).lower() if ch.isalnum())
    group = "".join(ch for ch in str(product.get("variantGroupId", "")).lower() if ch.isalnum())
    storage = "".join(ch for ch in str(product.get("specs", {}).get("Storage", "")).lower() if ch.isalnum())
    color = "".join(ch for ch in str(product.get("specs", {}).get("Color", "")).lower() if ch.isalnum())
    return (brand, name, group, storage, color)

if catalog_path.exists():
    existing = json.loads(catalog_path.read_text(encoding="utf-8"))
else:
    existing = []

backup_path.write_text(json.dumps(existing, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

merged = []
by_id = {}
by_semantic = {}
for product in existing:
    key = semantic_key(product)
    pid = normalized_id(product.get("id", ""))
    by_semantic[key] = product
    by_id[pid] = product
    merged.append(product)

added = 0
updated = 0
for incoming in products:
    pid = normalized_id(incoming["id"])
    key = semantic_key(incoming)
    match = by_id.get(pid) or by_semantic.get(key)
    if match:
        changed = False
        for field in ("name", "brand", "category", "price", "originalPrice", "image", "rating", "reviews", "specs", "description", "inStock", "isDraft", "variantGroupId", "variantBaseName"):
            if incoming.get(field) is not None and (field not in match or match[field] in (None, "", 0, False)):
                match[field] = incoming[field]
                changed = True
        if changed:
            updated += 1
        continue

    merged.append(incoming)
    by_id[pid] = incoming
    by_semantic[key] = incoming
    added += 1

catalog_path.write_text(json.dumps(merged, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print(json.dumps({"existing": len(existing), "incoming": len(products), "added": added, "updated": updated, "final": len(merged), "backup": str(backup_path)}, indent=2))
