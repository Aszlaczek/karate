---
title: 'Atlas: pionowy kadr 1/3 + opis 2/3, nowoczesny szlif karty'
type: feature
ticket: ''
created: '2026-12-01'
status: built
baseline_revision: '8a5a9e450091c10de318f6c95ba03e0c9c2569c4'
route: full
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** W atlasie technik karta kładzie zdjęcie na górze na wąskim pasie 210px z `object-fit: contain`; pionowe media (9:16) są ściśnięte z białymi pasami, a karta wygląda jak prosty kafel, nie nowoczesny editorial.

**Approach:** Karta techniki i karta słownika w siatce atlasu dzieli się na dwie kolumny ~1/3 media (lewa, pełna wysokość, `object-fit: cover`, kadr wyśrodkowany) i ~2/3 treść (prawa); siatka: 3 kolumny ≥1100px, 2 poniżej 1100px, 1 poniżej 700px z powrotem do układu pionowego; stosowany „szlif redakcyjny”: hairline z `--line`, zaokrąglenie 4–6px, cień + uniesienie ≤4px tylko na hover, kadr skaluje się ≤3,5%, przejścia 200–300ms, tylko tokeny z `src/styles/tokens.css`, bez nowych zależności; treść i semantyka kart bez zmian.

## Boundaries & Constraints

**Always:**

- Paleta i typografia wyłącznie z `src/styles/tokens.css`.
- Kadrowanie `cover` dotyczy tylko miniatur kart; `object-fit: contain` zostaje w modalu i galerii mediów.
- `aria-label` `Otwórz szczegóły techniki <nazwa>` i rola button bez zmian; karta pozostaje jednym celem kliknięcia; focus widoczny.
- Istniejące testy przechodzą bez zmiany asercji.
- Brak CLS: kolumna mediów rezerwuje miejsce przed wczytaniem obrazka; `loading="lazy"` zostaje.

**Never:**

- Brak zmian kopii, pól, filtrowania, kolejności kart, zachowania modala.
- Karty słownika na `/slownik` i `GlossaryCard.static` w innych siatkach pozostają bez zmian wizualnych; podział 1/3–2/3 tylko w siatce atlasu.
- Brak zmian w `TechniqueModal`, `MediaGallery`, `CardThumbnail` poza reużyciem; brak nowych zależności.
- Brak inline-komentarzy o procesie (AC/epic/story).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Pionowe zdjęcie/wideo | miniatura 9:16, karta w siatce ≥1100px | lewa kolumna ~1/3 wypełniona `cover`, brak pasów tła, kadr wyśrodkowany | brak |
| Poziome zdjęcie | miniatura 16:9 | `cover` w tej samej kolumnie, przycięcie poziomym; jedna reguła | brak |
| Brak mediów | technika/hasło bez zdjęcia | placeholder kanji+wymowa / `ZoneIllustration`, ta sama kolumna, bez pustej białej kolumny | brak |
| Film | `isFirstMediaVideo`, poster lub YouTube | ikona odtwarzania widoczna, nienachodząca na etykiety, kadr `cover` | brak |
| Karta słownika w atlasie | `GlossaryCard` w `.tech-grid` | ten sam podział 1/3–2/3; wrapper treści w kolumnie 2 | brak |
| Karta słownika poza atlasem | `/slownik`, `static` | bez zmian | brak |
| Szerokość 700–1099px | okno | 2 kolumny | brak |
| Szerokość <700px | okno | 1 kolumna, karta pionowa, media na górze, pełna szerokość | brak |
| Brak `thumbnail` i brak `zone` w słowniku | hasło bez mediów | karta słownika w atlasie: treść w tej samej siatce; kolumna mediów nie renderuje obrazka | brak |

</frozen-after-approval>

## Code Map

- `src/features/technique/components/TechniqueCard.tsx` -- karta techniki; `.tech-image` + `.tech-body`, już sąsiednie; bez zmian JSX.
- `src/features/technique/styles/technique.css` -- `.tech-grid`, `.tech-card`, `.tech-image`, `.tech-image .technique-media` (object-fit), breakpointy 980/700 → przepięcie na 1100/700; szlif karty.
- `src/features/shared/components/CardThumbnail.tsx` -- renderuje `<span className=...>` + `<img className=...>` + `.media-card-play`; bez zmian.
- `src/features/technique/styles/media-gallery.css` -- `.media-card-thumb`, `.media-card-thumb > img` object-fit contain, `.media-card-play`; nadpisanie tylko w zakresie kart atlasu.
- `src/features/glossary/components/GlossaryCard.tsx` -- opakować treść w `<span className="glossary-body">`; placeholder `glossary-image.diagram`; bez zmian poza wrapperem.
- `src/features/glossary/styles/glossary.css` -- `.glossary-card`, `.glossary-image`; ostylować `.tech-grid .glossary-card` w tej samej siatce; /slownik `.glossary-grid` bez zmian.
- `src/features/technique/components/__tests__/TechniquesSection.test.tsx`, `src/features/glossary/components/__tests__/GlossaryPage.test.tsx` -- istniejące testy bez zmian; opcjonalny test struktury.
- `src/styles/tokens.css` -- tylko odczyt tokenów.

## Tasks & Acceptance

**Execution:**
- [ ] `src/features/technique/styles/technique.css` -- karta `.tech-card` dwukolumnowa grid 1fr/2fr, `.tech-image` pełna wysokość `height:100%`, media `cover`, szlif hairline/radius/shadow/hover, breakpointy siatki 1100/700, pionowy fallback <700px, `.tech-grid .glossary-card` ten sam podział.
- [ ] `src/features/glossary/components/GlossaryCard.tsx` -- wrapper `glossary-body` na treść po obrazku.
- [ ] `src/features/glossary/styles/glossary.css` -- `.glossary-body` + `.tech-grid .glossary-card` dwukolumnowo tylko w atlasie; `.glossary-image` pełna wysokość + `cover` w tym zakresie.
- [ ] `src/features/technique/styles/media-gallery.css` -- w zakresie kart atlasu `.media-card-thumb > img { object-fit: cover }`, zachować `.media-card-play` widoczny.
- [ ] testy -- dodać test struktury (wrapper `glossary-body`; `.tech-image` + `.tech-body`), nie osłabiać asercji.

**Acceptance Criteria:**
- Given karta w siatce atlasu przy szerokości ≥700px, when renderowana, then media zajmują lewą kolumnę 30–36% szerokości, treść prawą 64–70%, obie równej wysokości karty.
- Given miniatura pionowa lub pozioma, when wyświetlana w karcie, then wypełnia kolumnę `object-fit: cover` wyśrodkowanym kadrem bez pasów tła i bez zniekształcenia.
- Given kategoria, numer porządkowy i wskaźnik filmu, when karta renderowana, then wszystkie widoczne i nienachodzące na siebie przy kolumnie mediów ≥100px.
- Given technika/hasło bez zdjęcia, when renderowana, then lewa kolumna pokazuje dotychczasowy placeholder bez pustej białej kolumny.
- Given okno ≥1100px, then 3 kolumny; 700–1099px → 2 kolumny; <700px → 1 kolumna i karta pionowa.
- Given hover, then cień + uniesienie ≤4px + kadr ≤3,5%, przejścia 200–300ms, zero skoku układu, kolory tylko z tokenów.
- Given karta słownika w `.tech-grid`, then ten sam podział; given karta na `/slownik`, then bez zmian.
- Given aria-label i rola button, when testy (`npm test`), then przechodzą bez zmiany asercji.
- Given `npm run build`, then `tsc -b && vite build` zielone.

## Implementation Notes

- Applied: `.tech-card` grid `1fr 2fr`, `var(--line)`, radius 6px, `overflow:hidden`, hover `color-mix(in srgb, var(--ink) 12%, transparent)` + `translateY(-4px)`, `.tech-image` `height:100%`, full-bleed `.technique-media-frame`, media `object-fit:cover` + `object-position:center`, `scale(1.035)`, breakpoints `max-width:1099px`/`max-width:699px` with `<700px` vertical fallback, `.tech-image > span:not(.technique-media-frame)` category, `.glossary-body` wrapper, `.tech-grid .glossary-card`, scoped `.tech-grid .glossary-card:hover` tokenized shadow. `/slownik`, `.glossary-grid`, `.glossary-card.static`, `TechniqueModal`, `MediaGallery`, `CardThumbnail`, `TechniqueCard.tsx` unchanged; `object-fit:contain` retained in modal/gallery.
- Tests added (no assertions weakened): structural `.tech-image`+`.tech-body`; `.glossary-body`.
- Not pixel-verified (no browser harness in repo): `cover` cropping, hover, breakpoints, `:has()` support, `color-mix`, kanji placeholder sizing in ~133px column — see `## Verification` manual checks. Pre-existing `@media (max-width:700px)` retained alongside new `@media (max-width:699px)`. Pre-existing `#fff` media backgrounds left (deferred).
- Risk note from implementation subagent: hover shadow uses `color-mix(in srgb, var(--ink) 12%, transparent)`; `object-position` center vs `center top` coincide for ~9:16 (see Review Triage Log).

## Plan Change Log

## Review Triage Log

Quick lens (quick review, review_loop_iteration 0). Counts: high 0, medium 0, low 1, false 1, maybe-false 0. Routed: patch 1, defer 1, intent_gap 0, bad_plan 0.

- **false** | reject | `technique.css`, `glossary.css`, `media-gallery.css` — claim `object-position: center` doesn't meet plan `object-position: center top`. Disproved: frozen AC requires "kadr wyśrodkowany" (centered); for ~9:16 sources in a tall ~1/3 column `cover` crops sides, not top/bottom, so `center top` coincides with `center`; no rendered output shown. Real internal plan conflict: frozen AC says `center`, non-frozen Design Notes says `center top`; `center` kept to satisfy frozen AC; this change's Design Notes line was reconciled to `center`.
- **low** | patch | `glossary.css` `.glossary-card:hover` hardcoded `rgba(23, 25, 22, 0.1)` shadow applies inside `.tech-grid` while token-only is required. Smallest fix: scoped `.tech-grid .glossary-card:hover { box-shadow: 0 16px 34px color-mix(in srgb, var(--ink) 10%, transparent); }`. Applied; `npx vitest run src/features/glossary` 9/9, full `npm test` 38/38, `npm run build` green; `/slownik` untouched. Pre-existing base rule not removed.
- **defer** | defer | `technique.css` `.technique-photo-frame background:#fff`, `glossary.css` `.glossary-image background:#fff`. Hardcoded `#fff`, pre-existing, not introduced by this change; tokenizing it would render `#fff`→`var(--white)` (`#fffdf8`) and touch `/slownik`. Recorded in `deferred-work.md`.

## Design Notes

Jedna reguła kadrowania: `object-fit: cover`, `object-position: center`. Frozen AC wymaga "kadr wyśrodkowany"; dla dokładnych ~9:16 w wąskiej kolumnie `cover` tnie poziomo, więc `center top` nie różni się od `center`. W pionowym fallbacku <700px `cover` w szerokim pasie. Zaokrąglenie karty i kadru 6px.

## Verification

**Commands:**
- `npm test` -- expected: vitest run zielone (w tym `TechniquesSection`, `GlossaryPage`, `MediaGallery`, `TechniqueModal`).
- `npm run build` -- expected: `tsc -b && vite build` zielone.

**Manual checks (if no CLI):**
- 1440px: 3 kolumny, karta ~1/3 media + ~2/3 opis, pionowe media wypełniają kolumnę bez pasów; etykiety/ikona filmu widoczne.
- 1024px: 2 kolumny.
- 390px: 1 kolumna, karta pionowa.
- `/slownik` bez zmian; modal techniki bez zmian (`contain`).
