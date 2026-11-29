import type { MediaItem, Technique } from "@/data/types";
import { getLevelsForTechnique } from "@/data";
import MediaGallery from "@/features/technique/components/MediaGallery";
import TechniqueIllustration from "@/features/technique/components/TechniqueIllustration";
import EntryModalShell from "@/features/shared/components/EntryModalShell";
import Icon from "@/components/ui/Icon";

const SAFETY_NOTE =
  "Ćwicz pod opieką instruktora. Zdjęcie poglądowe nie zastępuje korekty technicznej sensei. Programy egzaminacyjne mogą różnić się między organizacjami i dojo.";

const TechniqueModal = ({ technique, onClose }: { technique: Technique; onClose: () => void }) => {
  const levels = getLevelsForTechnique(technique);
  const visualItems: MediaItem[] = technique.image
    ? [
        { type: "image", src: technique.image, label: technique.name, alt: technique.name },
        ...technique.media,
      ]
    : technique.media;

  return (
    <EntryModalShell
      ariaLabel={`Szczegóły techniki ${technique.name}`}
      closeLabel="Zamknij szczegóły techniki"
      onClose={onClose}
      panelClassName="technique-detail-panel"
      category={technique.category}
      overline="Wizualizacja techniki"
      kanji={technique.japanese}
      eyebrow={`Atlas / ${technique.category}`}
      title={technique.name}
      reading={technique.reading}
      visual={
        visualItems.length > 0 ? (
          <MediaGallery key={technique.id} items={visualItems} title={technique.name} />
        ) : (
          <TechniqueIllustration technique={technique} />
        )
      }
      knowledge={technique.knowledge}
      description={technique.description}
      beforeDetail={
        <div className="detail-levels" aria-label="Stopnie w programie atlasu">
          {levels.map((level) => <span key={level.id}>{level.kyu}</span>)}
        </div>
      }
      afterDetail={
        <div className="checkpoint">
          <Icon name="target" size={22} />
          <div><small>Najważniejszy punkt</small><strong>{technique.focus}</strong></div>
        </div>
      }
      safetyNote={SAFETY_NOTE}
    />
  );
};

export default TechniqueModal;
