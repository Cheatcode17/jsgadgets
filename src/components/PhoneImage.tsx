import { useEffect, useMemo, useState, type ImgHTMLAttributes } from "react";
import { getPhoneModelImagePath } from "@/data/phoneModels";

interface PhoneImageProps {
  modelKey?: string | null;
  unitPhotoUrl?: string | null;
  alt: string;
  className?: ImgHTMLAttributes<HTMLImageElement>["className"];
}

const placeholderPath = "/placeholder.svg";

function isLocalUnitPhoto(path: string): boolean {
  return path.startsWith("/api/phone-images/units/")
    || path.startsWith("/api/product-images/")
    || path.startsWith("blob:");
}

const PhoneImage = ({ modelKey, unitPhotoUrl, alt, className }: PhoneImageProps) => {
  const imagePaths = useMemo(() => {
    const unitPhoto = unitPhotoUrl && isLocalUnitPhoto(unitPhotoUrl) ? unitPhotoUrl : null;
    return [...new Set([unitPhoto, getPhoneModelImagePath(modelKey), placeholderPath].filter((path): path is string => Boolean(path)))];
  }, [modelKey, unitPhotoUrl]);
  const [failedPaths, setFailedPaths] = useState<string[]>([]);

  useEffect(() => {
    setFailedPaths([]);
  }, [imagePaths]);

  const src = imagePaths.find((path) => !failedPaths.includes(path)) || placeholderPath;

  return (
    <img
      src={src}
      alt={alt}
      className={className || "aspect-square h-full w-full object-contain"}
      loading="lazy"
      decoding="async"
      onError={() => setFailedPaths((paths) => paths.includes(src) ? paths : [...paths, src])}
    />
  );
};

export default PhoneImage;
