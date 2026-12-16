import { about } from "@/data";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import ContentSources from "@/features/learning/components/ContentSources";
import PersonCard from "@/features/about/components/PersonCard";

export default function AboutPage() {
  useDocumentTitle("O nas — kluby i ludzie | Kihon");

  return (
    <div className="section learning-page about-page">
      <header className="learning-heading">
        <p className="learning-eyebrow">O nas / ludzie i kluby</p>
        <h1>
          O nas.
          <br />
          <em>Ludzie i kluby.</em>
        </h1>
        <p>
          KIHON powstaje po to, żeby przygotowanie do egzaminu i treningu było
          prostsze. Za projektem stoją kluby karate Kyokushin z Lidzbarka
          Warmińskiego i Bartoszyc oraz osoby, które dzielą się swoim
          doświadczeniem.
        </p>
        <p className="about-source-link">
          <a
            href="https://karate.bartoszyce.info.pl"
            target="_blank"
            rel="noopener noreferrer"
          >
            Strona klubowa
          </a>
        </p>
      </header>

      <section
        className="about-locations"
        aria-labelledby="about-locations-title"
      >
        <header className="about-section-heading">
          <p className="learning-eyebrow">Treningi w regionie</p>
          <h2 id="about-locations-title">
            Gdzie <em>trenujemy?</em>
          </h2>
          <p>
            Lidzbark Warmiński, Bartoszyce i pięć filii. Każda sekcja ma osobny
            kafelek z dniami i godzinami treningów.
          </p>
        </header>

        <div className="about-location-grid">
          {about.locations.map((location) => (
            <article
              className="about-location"
              id={`location-${location.id}`}
              key={location.id}
              aria-labelledby={`location-${location.id}-title`}
            >
              <h3 id={`location-${location.id}-title`}>{location.name}</h3>
              <div className="about-location-schedule">
                <p className="about-location-label">Treningi</p>
                <strong className="about-location-days">{location.days}</strong>
                <span className="about-location-time">{location.time}</span>
              </div>
              <p className="about-location-venue">
                {location.address
                  ? `${location.venue}, ${location.address}`
                  : location.venue}
              </p>
            </article>
          ))}
        </div>
        <ContentSources sources={about.locationSources} />
      </section>

      <section className="about-people" aria-labelledby="about-people-title">
        <header className="about-section-heading">
          <p className="learning-eyebrow">Ludzie KIHON</p>
          <h2 id="about-people-title">
            Dzielą się <em>doświadczeniem.</em>
          </h2>
          <p>
            Osoby, które współtworzą treści i pomagają zadbać o poprawność
            materiałów.
          </p>
        </header>

        <div className="about-people-grid">
          {about.people.map((person) => (
            <PersonCard key={person.id} person={person} />
          ))}
        </div>
      </section>
    </div>
  );
}
