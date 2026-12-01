import { resolveMediaSrc } from "@/features/technique/components/media";

interface CardThumbnailProps {
  src: string;
  alt: string;
  className: string;
  imageClassName?: string;
}

/** Statyczna miniatura kafelka: obraz z katalogu mediów. */
export default function CardThumbnail({
  src,
  alt,
  className,
  imageClassName = "",
}: CardThumbnailProps) {
  return (
    <span className={className}>
      <img
        className={imageClassName}
        src={resolveMediaSrc(src)}
        alt={alt}
        loading="lazy"
        decoding="async"
      />
    </span>
  );
}
