import { useState } from "react";
import type { AboutPerson } from "@/data/types";
import CardThumbnail from "@/features/shared/components/CardThumbnail";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export default function PersonCard({ person }: { person: AboutPerson }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article
      className="glossary-card static person-card"
      aria-labelledby={`person-${person.id}-name`}
    >
      {imageFailed ? (
        <span
          className="glossary-image media-card-thumb person-image person-image-fallback"
          aria-hidden="true"
        >
          <span className="person-initials">{initials(person.name)}</span>
        </span>
      ) : (
        <CardThumbnail
          src={person.image}
          alt={person.imageAlt}
          className="glossary-image media-card-thumb person-image"
          imageClassName="person-photo"
          onError={() => setImageFailed(true)}
        />
      )}
      <div className="glossary-body person-body">
        <div className="person-meta">
          <span className="person-role">{person.role}</span>
          <span className="person-rank">{person.rank}</span>
        </div>
        <h3 id={`person-${person.id}-name`}>{person.name}</h3>
        <p className="person-belt">{person.belt}</p>
        <p className="person-description">{person.description}</p>
        <p className="person-club">{person.club}</p>
      </div>
    </article>
  );
}
