import type { Product } from "@/data/products";
import PhoneImage from "@/components/PhoneImage";
import { isIPhoneProduct } from "@/data/phoneModels";

interface ProductImageProps {
  product: Product;
  alt?: string;
  className?: string;
  loading?: "eager" | "lazy";
}

const ProductImage = ({ product, alt = product.name, className, loading = "lazy" }: ProductImageProps) => {
  if (isIPhoneProduct({ name: product.name, category: product.category || "" })) {
    return (
      <PhoneImage
        modelKey={product.modelKey}
        unitPhotoUrl={product.unitPhotoPath}
        alt={alt}
        className={className}
      />
    );
  }

  const legacyClassName = className?.replace(/\bobject-contain\b/g, "object-cover");
  return <img src={product.image || "/placeholder.svg"} alt={alt} className={legacyClassName} loading={loading} />;
};

export default ProductImage;
