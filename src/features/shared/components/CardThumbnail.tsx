import { resolveMediaSrc } from "@/features/technique/components/media";

interface CardThumbnailProps {
  src: string;
  alt: string;
  className: string;
  imageClassName?: string;
  onError?: () => void;
}

/** Statyczna miniatura kafelka: obraz z katalogu mediów. */
export default function CardThumbnail({
  src,
  alt,
  className,
  imageClassName = "",
  onError,
}: CardThumbnailProps) {
  return (
    <span className={className}>
      <img
        className={imageClassName}
        src={resolveMediaSrc(src)}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={onError}
      />
    </span>
  );
}
