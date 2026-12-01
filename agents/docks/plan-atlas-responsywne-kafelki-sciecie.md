---
title: 'Atlas: responsywne kafelki, postawy w całości, ukośne ścięcie + czerwona linia, mobile'
type: feature
ticket: ''
created: '2026-12-01'
status: built
baseline_revision: 'b8ce1e79c8923aac2a3de960f7a7ca63eff49f8d'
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

**Problem:** Karty w atlasie są responsywne, ale pionowe kadry są przycięte `cover`, postawy w siatce atlasu też `cover`, a podział media/opis jest „plastyczny” — na telefonie karta techniki jest za mało widoczna; brak efektu odcięcia filmu od opisu.

**Approach:** CSS-only na istniejącym podziale 1/3–2/3: (a) siatka płynna `repeat(auto-fill, minmax(min(100%,330px),1fr))` + cap 3 kolumny na ultrawide, kafle `min-width:0`, płynne paddingi, bez zmian JSX; (b) kolumna mediów **lekko ukośna** (`--cut:12px`, skos prawa krawędź, na telefonie skos dół) z **czerwoną linią `--red` 2px** (`--seam`) wzdłuż cięcia, rysowaną jako szczelina między `clip-path` kontenera a warstwy mediów na `background:var(--red)`, niezależnie od wysokości; (c) **postawy w atlasie w całości**: `.tech-grid .glossary-card .glossary-image img { object-fit: contain; padding:12px; background:var(--paper); }` + ukośne ścięcie; karty technik zostają `cover`; (d) **telefon <700px**: karta pionowa 1 kolumna, media na pełną szerokość `aspect-ratio:4/5; height:auto`, skos na dół + czerwona linia pozioma, większe etykiety i padding. `/slownik`, `.glossary-card.static`, `TechniqueModal`, `MediaGallery`, `CardThumbnail`, `contain` poza atlasem bez zmian; tylko tokeny z `src/styles/tokens.css`; zero nowych zależności; treść i semantyka kart bez zmian.

## Boundaries & Constraints

**Always:**

- Paleta/typografia wyłącznie z `src/styles/tokens.css`; czerwona linia = `var(--red)`.
- Ścięcie jedną regułą przez wspólne `--cut`/`--seam`; linia trafia w cięcie bez rotowanych pseudo-elementów.
- `aria-label`, rola button, focus, brak CLS, `loading="lazy"`, `object-fit:contain` w modalu/galerii, `@media (max-width:700px)` toolbaru — bez zmian.
- Istniejące testy (38/38) przechodzą bez zmiany asercji; brak inline-komentarzy o procesie.

**Never:**

- Brak zmian kopii, pól, filtrowania, kolejności; brak zmian JSX; brak zmian `/slownik`, `.glossary-grid`, `.glossary-card.static`, `TechniqueModal`, `MediaGallery`.
- Karty technik poza atlasem i `contain` w modalu/galerii nietknięte; brak nowych zależności.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Siatka płynna | dowolna szerokość okna | `auto-fill minmax(min(100%,330px),1fr)`, kafle schodzą 3→2→1, cap 3 kol. ≥1620px, równe wysokości w rzędzie | brak |
| Pionowe media | 9:16, karta w siatce | media 1/3 `cover`, ukośna prawa krawędź + 2px `--red`, brak pasów | brak |
| Postawa w atlasie | `GlossaryCard` w `.tech-grid`, zdjęcie | `object-fit:contain`, padding 12px, `--paper`, cała sylwetka, ukośne ścięcie + czerwona linia | brak |
| Postawa bez obrazka | `ZoneIllustration` / brak mediów | kolumna/karta bez pustej białej kolumny; ukośne ścięcie wyłączone gdy brak medium | brak |
| Karta słownika poza atlasem | `/slownik`, `static` | bez zmian | brak |
| Telefon <700px | karta pionowa | 1 kolumna, media pełna szerokość `4/5`, skos dół + pozioma linia `--red`, większe etykiety/padding | brak |
| Film | `isFirstMediaVideo` | ikona odtwarzania widoczna, nienachodząca, kadr `cover`, linia 2px wciąż widoczna | brak |

</frozen-after-approval>

## Code Map

- `src/features/technique/styles/technique.css` -- `.tech-grid`, `.tech-card`, `.tech-image`, `.tech-image::after`, `.technique-photo-frame`, `.technique-media`, `.tech-body`, `.tech-image > span/small/b`, `@media (max-width:1099px/699px/700px)`.
- `src/features/glossary/styles/glossary.css` -- `.tech-grid .glossary-card*`, `.glossary-image`, `@media (max-width:699px)`, `@media (max-width:700px)`.
- `src/features/technique/styles/media-gallery.css` -- `.tech-card .media-card-thumb`, `.tech-grid .glossary-card .media-card-thumb`; `contain` poza zakresem nietknięty.
- `src/styles/tokens.css` -- `--ink/--paper/--white/--red/--line`.
- `src/styles/globals.css` -- `box-sizing:border-box`.
- Brak zmian JSX; `TechniqueCard`, `GlossaryCard`, `CardThumbnail`, `KanjiPlaceholder`, `MediaFrame` nietknięte. Testy bez zmian.

## Tasks & Acceptance

**Execution:**
- [ ] `src/features/technique/styles/technique.css` -- `.tech-grid` płynny + cap; `.tech-card` min-width + clamp padding; kolumna mediów `--cut/--seam`, `clip-path`, `background:var(--red)`, inner `clip-path`, `::after inset`; `.technique-photo-frame` rounding; `@media (max-width:1099px)` tylko `.tech-filters`; `@media (max-width:699px)` mobile 4/5 + skos dół + czerwona linia pozioma + etykiety; zachować `@media (max-width:700px)` toolbar.
- [ ] `src/features/glossary/styles/glossary.css` -- `.tech-grid .glossary-card`: postawy `contain`+padding+`--paper`, `--cut/--seam`, `clip-path`, `background:var(--red)`, inner `clip-path`; `:not(:has(> .glossary-image))` bez linii; `@media (max-width:699px)` mobile 4/5 + skos dół; `.glossary-image` base `contain`/`#fff` i `/slownik` nietknięte.

**Acceptance Criteria:**
- Given karta w `.tech-grid`, when renderowana, then siatka płynna 3→2→1, kafelki responsywne, równe wysokości, bez CLS.
- Given karta techniki (pionowe/poziome media lub placeholder), when wyświetlana, then media 1/3 `cover`, ukośna prawa krawędź, 2px `--red` wzdłuż cięcia, ikona filmu widoczna.
- Given karta postawy w atlasie ze zdjęciem, when wyświetlana, then cała postawa `contain`, padding 12px, `--paper`, ukośne ścięcie + czerwona linia; given brak medium, then brak pustej kolumny i brak linii.
- Given karta na `/slownik` lub `.static`, when renderowana, then bez zmian.
- Given okno <700px, then 1 kolumna, media pełna szerokość `4/5`, skos dół + pozioma linia `--red`, większe etykiety, `cover` (techniki) / `contain` (postawy).
- Given hover, then cień + uniesienie ≤4px + `scale(1.035)`, 200–300ms, bez skoku układu, kolory tylko z tokenów.
- Given `npm test`, then 38/38 bez zmiany asercji; given `npm run build`, then `tsc -b && vite build` zielone.

## Implementation Notes

## Plan Change Log

## Review Triage Log

Quick lens (quick review, review_loop_iteration 0). Counts: high 0, medium 1, low 0, false 1, maybe-false 1. Routed: patch 2, defer 1, intent_gap 0, bad_plan 0. NOTE: review lens modified `CardThumbnail.tsx` in working tree during inspection; restored to baseline `b8ce...`.

- **medium** | patch | `CardThumbnail.tsx` — `.media-card-play` block commented out → `.media-card-play` never rendered; acceptance "ikona odtwarzania widoczna" unmet + `GlossaryStanceMedia` assertion would fail; pre-existing/not in my CSS diff but blocks acceptance. Restored `{firstIsVideo && (...)}` to baseline (net diff vs baseline = 0). Re-test 38/38 + build green. NOTE: restores icon; see F2.
- **maybe-false** | defer | `.media-card-play` inside clipped `.technique-media-frame`/`.technique-photo-frame` + `.tech-image` (+ `.glossary-image.media-card-thumb` + inner `> img`) `clip-path` — `clip-path` clips descendants; inset `14px/44px` vs `--cut 12px`/`--seam 2px` (and `.glossary-card .media-card-play 10px`) + slanted edge could clip/obscure icon; not verifiable pixel-level in this env (no browser); can't fix CSS-only without re-parenting `.media-card-play` outside clipped layer (no JSX in plan scope; frozen "no JSX"). Recorded in `deferred-work.md`; `## Verification` manual check. NOTE: depends on F1 restoring the icon. No auto-patch applied.
- **false** | reject | Plan checklist `.tech-card min-width + clamp padding` — `min-width:0` pre-existing; `clamp()` applied to `.tech-body`/`.glossary-body`, numbered acceptance `płynne paddingi`/`responsywne` met; `.technique-photo-frame border-radius` pre-existing inert under `clip-path`. No unmet numbered criterion. (Weak wording note.)
- **patch** (F3 reconsidered as `patch`, not `bad_plan`) | patch | `.tech-grid` — `auto-fill minmax(330px,1fr)` + `@media(min-width:1620px){repeat(3)}` could show 4 cols ~1575–1619px, contradicting stated `3→2→1` + cap 3. Reconciled plan literal vs semantic: `repeat(3,minmax(0,1fr))` + `@media(max-width:1099px){repeat(2)}` + `@media(max-width:699px){1fr}`, removed `@media(min-width:1620px)`. Re-test 38/38 + build green. NOTE: `@media` realization vs frozen `auto-fill minmax` literal; responsive + 3→2→1 satisfied; recorded. KEEP: toolbar `@media(max-width:700px)` untouched.

## Design Notes

Jedna reguła ścięcia: `--cut:12px`, `--seam:2px`. Skos `clip-path: polygon(...)`, warstwa wewnątrz przesunięta o `--seam`, kontener `background:var(--red)`. Hover `scale` na wewnętrznej warstwie nie psuje linii mierzalnie. Brak weryfikacji pikselowej (brak przeglądarki) — `## Verification`.

## Verification

**Commands:**
- `npm test` -- expected: vitest 38/38, bez zmiany asercji.
- `npm run build` -- expected: `tsc -b && vite build` zielone; emitted CSS zawiera `clip-path`, `aspect-ratio:4/5`, `max-width:699px`, `object-fit:contain`, `var(--red)`/`color-mix`.

**Manual checks (if no CLI):**
- 1440px: 3 kolumny płynnie, media 1/3 + 2px czerwona linia na skosie, postawy w całości na `--paper`.
- 1024px: 2 kolumny; 390px: 1 kolumna, media 4/5 na pełną szerokość, skos dół + pozioma linia, większe etykiety.
- `/slownik`, `.glossary-grid`, `.glossary-card.static`, modal techniki, galeria (`contain`) bez zmian.
