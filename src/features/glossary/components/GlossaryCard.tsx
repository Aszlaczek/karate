import { getMediaThumbnail } from "@/features/technique/components/media";
import CardThumbnail from "@/features/shared/components/CardThumbnail";
import ZoneIllustration, { zoneForEntry } from "./ZoneIllustration";
import Card from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";

interface GlossaryCardProps {
  entry: import("@/data/types").GlossaryEntry;
  static?: boolean;
  onClick?: () => void;
}

export default function GlossaryCard({
  entry,
  static: isStatic = false,
  onClick,
}: GlossaryCardProps) {
  const zone = zoneForEntry(entry.id);
  const isInteractive = !isStatic && typeof onClick === "function";
  const thumbnail = entry.image ?? getMediaThumbnail(entry.media);
  const hasVideo = entry.media.length > 0;

  return (
    <Card
      as={isInteractive ? "button" : "article"}
      className={`glossary-card${isStatic ? " static" : ""}`}
      onClick={onClick}
      aria-label={isInteractive ? `Otwórz hasło ${entry.term}` : undefined}
    >
      {thumbnail ? (
        <CardThumbnail
          src={thumbnail}
          alt={entry.term}
          className="glossary-image media-card-thumb"
          firstIsVideo={hasVideo}
        />
      ) : zone ? (
        <span className="glossary-image diagram">
          <ZoneIllustration zone={zone} />
        </span>
      ) : null}
      <span className="glossary-body">
        <span className="glossary-japanese">{entry.japanese}</span>
        <span className="glossary-reading">
          Wymowa: <strong>{entry.reading}</strong>
        </span>
        <strong className="glossary-term">{entry.term}</strong>
        <span className="glossary-summary">{entry.description}</span>
        {!isStatic && (
          <span className="glossary-hint">
            Zobacz hasło <Icon name="arrow" size={14} />
          </span>
        )}
      </span>
    </Card>
  );
}
