function uniqueImagePaths(...paths) {
  return [...new Set(paths.flatMap((value) => Array.isArray(value) ? value : [value]).filter((value) =>
    typeof value === "string" && value.trim() !== "" && value !== "/placeholder.svg"
  ))];
}

export function getPublicProducts(products) {
  if (!Array.isArray(products)) return [];

  const groupedProducts = new Map();
  for (const product of products) {
    if (!product?.variantGroupId) continue;

    let group = groupedProducts.get(product.variantGroupId);
    if (!group) {
      const { variantGroupId, variantBaseName, ...baseProduct } = product;
      group = {
        product: {
          ...baseProduct,
          id: variantGroupId,
          name: variantBaseName || baseProduct.name,
          specs: Object.fromEntries(
            Object.entries(baseProduct.specs || {}).filter(([key]) => !["Storage", "Color"].includes(key)),
          ),
        },
        variants: [],
      };
      groupedProducts.set(product.variantGroupId, group);
    }

    if (product.isDraft === true || !Number.isFinite(Number(product.price)) || Number(product.price) <= 0) continue;
    group.variants.push({
      id: String(product.id),
      options: Object.fromEntries(
        ["Storage", "Color"]
          .filter((key) => product.specs?.[key])
          .map((key) => [key, String(product.specs[key])]),
      ),
      price: Number(product.price),
      ...(Number(product.originalPrice) > 0 ? { originalPrice: Number(product.originalPrice) } : {}),
      image: product.image,
      images: uniqueImagePaths(product.images, product.unitPhotoPath, product.image),
      unitPhotoPath: product.unitPhotoPath || null,
      inStock: product.inStock === true,
    });
  }

  const publicProducts = [];
  const addedGroups = new Set();
  for (const product of products) {
    if (!product?.variantGroupId) {
      if (product?.isDraft !== true) {
        const listingImages = uniqueImagePaths(product.images, product.unitPhotoPath, product.image);
        const normalizedProduct = { ...product };
        if (listingImages.length > 0) {
          normalizedProduct.image = listingImages[0];
          normalizedProduct.images = listingImages;
        }
        publicProducts.push(normalizedProduct);
      }
      continue;
    }

    const groupId = product.variantGroupId;
    if (addedGroups.has(groupId)) continue;
    addedGroups.add(groupId);
    const group = groupedProducts.get(groupId);
    if (group.variants.length === 0) continue;

    const inStockVariants = group.variants.filter((variant) => variant.inStock);
    const priceVariants = inStockVariants.length ? inStockVariants : group.variants;
    const lowestPrice = Math.min(...priceVariants.map((variant) => variant.price));
    const imageVariant =
      group.variants.find((variant) => variant.inStock && variant.unitPhotoPath) ||
      group.variants.find((variant) => variant.unitPhotoPath) ||
      group.variants[0];
    const listingImages = uniqueImagePaths(
      group.variants.flatMap((variant) => variant.images),
      imageVariant.unitPhotoPath,
      imageVariant.image,
      group.product.unitPhotoPath,
      group.product.image,
    );
    publicProducts.push({
      ...group.product,
      price: lowestPrice,
      image: listingImages[0] || group.product.image,
      images: listingImages,
      unitPhotoPath: imageVariant.unitPhotoPath || group.product.unitPhotoPath,
      inStock: group.variants.some((variant) => variant.inStock),
      isDraft: false,
      variants: group.variants,
    });
  }

  return publicProducts;
}

export function resolveOrderItem(product, item) {
  const quantity = Number(item?.quantity);
  if (!product || !Number.isInteger(quantity) || quantity <= 0 || quantity > 100) return null;

  const hasVariants = Array.isArray(product.variants);
  const variant = hasVariants
    ? product.variants.find((option) => option.id === String(item?.variantId))
    : null;
  if (hasVariants && !variant) return null;
  if (variant && (!variant.inStock || !Number.isFinite(Number(variant.price)) || Number(variant.price) <= 0)) {
    return null;
  }

  const optionsLabel = variant ? Object.values(variant.options || {}).join(" / ") : "";
  return {
    id: String(product.id),
    ...(variant ? { variantId: String(variant.id) } : {}),
    name: `${String(product.name)}${optionsLabel ? ` (${optionsLabel})` : ""}`,
    category: String(product.category || "Other"),
    price: Math.round(Number(variant?.price ?? product.price) || 0),
    quantity,
  };
}
