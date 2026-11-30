import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { MediaItem, Zone } from "@/data/types";
import { ZONES, ZONE_LABELS } from "@/data/zones";
import Icon from "@/components/ui/Icon";
import MediaFrame from "./MediaFrame";
import { resolveMediaSrc } from "./media";

interface MediaGalleryProps {
  items: MediaItem[];
  title: string;
  className?: string;
}

/** Galeria ujęć techniki, postawy lub hasła — płaska lista, bez podziału na sekcje. */
const MediaGallery = ({ items, title, className = "" }: MediaGalleryProps) => {
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null);
  const [activeSrc, setActiveSrc] = useState(items[0]?.src ?? "");
  const thumbsRef = useRef(new Map<number, HTMLButtonElement>());

  const availableZones = useMemo(
    () => ZONES.filter((zone) => items.some((item) => item.zone === zone)),
    [items],
  );

  // Filtr poziomu jest aktywny tylko w technice wielopoziomowej. Brak „Wszystkie poziomy”.
  const effectiveZone: Zone | null =
    selectedZone && availableZones.includes(selectedZone)
      ? selectedZone
      : availableZones.length > 1
        ? availableZones[0]
        : null;

  const visible = useMemo(
    () => (effectiveZone ? items.filter((item) => item.zone === effectiveZone) : items),
    [items, effectiveZone],
  );

  const activeIndex = Math.max(0, visible.findIndex((item) => item.src === activeSrc));
  const active = visible[activeIndex];

  const applyZone = (next: Zone) => {
    setSelectedZone(next);
    const nextVisible = items.filter((item) => item.zone === next);
    setActiveSrc(nextVisible[0]?.src ?? "");
  };

  const selectThumb = (index: number) => {
    const item = visible[index];
    if (!item) return;
    setActiveSrc(item.src);
    thumbsRef.current.get(index)?.focus();
  };

  const onThumbsKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : -1;
    selectThumb((activeIndex + step + visible.length) % visible.length);
  };

  return (
    <div className={`media-gallery ${className}`.trim()}>
      {active ? (
        <div className="media-gallery-stage">
          <MediaFrame
            item={active}
            title={title}
            frameClassName="media-gallery-frame"
            zoneLabel={active.zone ? ZONE_LABELS[active.zone] : undefined}
          />
          {active.zone && <span className="media-gallery-zone-label">{ZONE_LABELS[active.zone]}</span>}
          <span className="media-gallery-counter">
            {activeIndex + 1} / {visible.length}
          </span>
          {active.caption && <p className="media-gallery-caption">{active.caption}</p>}
        </div>
      ) : (
        <p className="media-gallery-empty" role="status">Brak ujęć dla wybranego poziomu.</p>
      )}
      <div className="media-gallery-controls">
        {availableZones.length > 1 && (
          <div className="media-gallery-filters" role="group" aria-label="Poziom techniki">
            {availableZones.map((zone) => (
              <button
                key={zone}
                type="button"
                className="media-gallery-filter"
                aria-pressed={effectiveZone === zone}
                onClick={() => applyZone(zone)}
              >
                {ZONE_LABELS[zone]}
              </button>
            ))}
          </div>
        )}
        <div
          className="media-gallery-thumbs"
          role="group"
          aria-label="Wybierz ujęcie"
          onKeyDown={onThumbsKeyDown}
        >
          {visible.map((item, index) => {
            const thumb = item.type === "image" ? item.src : item.poster;
            const kindLabel = item.type === "video" ? "film" : "zdjęcie";
            return (
              <button
                key={item.src}
                type="button"
                ref={(element) => {
                  if (element) thumbsRef.current.set(index, element);
                  else thumbsRef.current.delete(index);
                }}
                className={`media-gallery-thumb${index === activeIndex ? " is-active" : ""}`}
                aria-pressed={index === activeIndex}
                aria-label={`${item.label} — ${kindLabel}${item.zone ? `, poziom ${ZONE_LABELS[item.zone]}` : ""}`}
                onClick={() => setActiveSrc(item.src)}
              >
                <span className="media-gallery-thumb-media">
                  {thumb ? (
                    <img src={resolveMediaSrc(thumb)} alt="" loading="lazy" decoding="async" />
                  ) : (
                    <Icon name={item.type === "video" ? "play" : "image"} size={20} />
                  )}
                  <span className={`media-gallery-type-badge is-${item.type}`}>
                    {item.type === "video" ? "▶ Film" : "▣ Zdjęcie"}
                  </span>
                  {item.zone && <span className="media-gallery-zone-badge">{ZONE_LABELS[item.zone]}</span>}
                </span>
                <span className="media-gallery-thumb-label">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MediaGallery;
