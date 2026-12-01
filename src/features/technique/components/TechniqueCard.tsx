import { useModals } from "@/store/modalStore";
import { getLevelsForTechnique } from "@/data";
import { getMediaThumbnail } from "./media";
import { ZONE_LABELS } from "@/data/zones";
import TechniqueIllustration from "./TechniqueIllustration";
import CardThumbnail from "@/features/shared/components/CardThumbnail";
import Icon from "@/components/ui/Icon";

interface TechniqueCardProps {
  technique: import("@/data/types").Technique;
}

export default function TechniqueCard({ technique }: TechniqueCardProps) {
  const { openTechnique } = useModals();
  const thumbnail = technique.image ?? getMediaThumbnail(technique.media);

  return (
    <article className="tech-card" onClick={() => openTechnique(technique)}>
      <button
        className="tech-image"
        type="button"
        aria-label={`Otwórz szczegóły techniki ${technique.name}`}
      >
        {thumbnail ? (
          <CardThumbnail
            src={thumbnail}
            alt=""
            className="technique-media-frame technique-photo-frame media-card-thumb"
            imageClassName="technique-media"
          />
        ) : (
          <TechniqueIllustration technique={technique} />
        )}
        <span>{technique.category}</span>
        <b>
          Poznaj technikę <Icon name="arrow" size={16} />
        </b>
      </button>
      <div className="tech-body">
        <div className="japanese">{technique.japanese}</div>
        <h3>{technique.name}</h3>
        <div className="pronunciation">
          Wymowa: <strong>{technique.reading}</strong>
        </div>
        <p>{technique.description}</p>
        <div className="tech-focus">
          <Icon name="target" size={17} />
          <span>Klucz:</span>
          <strong>{technique.focus}</strong>
        </div>
        {technique.zones.length > 0 && (
          <div className="tech-zones" aria-label="Poziomy techniki">
            {technique.zones.map((zone) => (
              <span key={zone} className={`tech-zone tech-zone-${zone}`}>
                {ZONE_LABELS[zone]}
              </span>
            ))}
          </div>
        )}
        <div className="tech-levels">
          {getLevelsForTechnique(technique).map((level) => (
            <span key={level.id}>{level.kyu}</span>
          ))}
        </div>
        <div className="tech-tags">
          {technique.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </div>
    </article>
  );
}
