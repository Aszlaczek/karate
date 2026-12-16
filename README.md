# KIHON — droga do egzaminu

[![CI + Deploy to GitHub Pages](https://github.com/Aszlaczek/web_karate/actions/workflows/deploy.yml/badge.svg)](https://github.com/Aszlaczek/web_karate/actions/workflows/deploy.yml)

Polskojęzyczny przewodnik po karate Kyokushin: stopnie, atlas technik, słownik, poradniki i historia. Statyczna aplikacja React bez backendu. Baza: 16 stopni, 120 technik, 68 haseł słownika, 345 filmów w R2.

## Start

Node.js 22.12+, npm.

```bash
npm ci
npm run dev
```

`npm run check` uruchamia testy i build. Aplikacja nie ma osobnego etapu budowania danych — cała treść jest importowana z `src/content/`.

## Komendy

| Komenda | Działanie |
| --- | --- |
| `npm run dev` / `npm run build` / `npm run preview` | Serwer deweloperski / build z `tsc -b` / podgląd `dist/`. |
| `npm test` / `npm run test:watch` | Vitest jednorazowo / w trybie obserwowania. |
| `npm run check` | `npm test && npm run build`. |

## Jedno miejsce edycji

```text
src/content/
  site.json                  # publiczny adres R2 i zdjęcie hero
  levels.json                # wymagania stopni — jedyne źródło poziomów
  glossary.json              # 8 kategorii i 68 haseł
  learning.json              # poradniki, historia, ciekawostki
  about.json                 # O nas: kluby i osoby
  dojo-kun.json
  techniques/
    _order.json              # kolejność technik
    <id>.json                # karta + wiedza + filmy
```

`src/data/` zawiera już tylko kod: typy, import treści, wyliczanie URL-i i selektory. Nie ma `atlas.json`, `public/data/` ani pobierania danych po kliknięciu.

### Technika

Jeden plik `src/content/techniques/<id>.json`:

```json
{
  "id": "mae-geri-chudan",
  "name": "Mae-geri chūdan chūsoku",
  "japanese": "前蹴り中段中足",
  "reading": "mae-geri czudan czusoku",
  "category": "Kopnięcia",
  "description": "...",
  "tags": ["Mae-geri", "Chūdan"],
  "focus": "Kolano i wyprost",
  "aliases": ["Mae-geri chudan"],
  "image": null,
  "zone": "chudan",
  "media": [
    {
      "source": "mae-geri-kakato-chudan-f1.mp4",
      "label": "Mae-geri chūdan chūsoku (kakato) — widok z przodu 1",
      "alt": "Mae-geri chūdan chūsoku: widok z przodu 1. Nagranie z dojo."
    }
  ],
  "knowledge": {
    "translation": "...",
    "nameParts": [],
    "sections": []
  }
}
```

- `source` to **tylko nazwa pliku** — URL-e wylicza `src/data/index.ts`.
- `image` to opcjonalne lokalne zdjęcie główne; gdy go nie ma, kafelek używa postera pierwszego filmu.
- `levels` **nie jest zapisywane** — wynika z `levels.json`.
- `zone` to opcjonalny poziom `jodan` / `chudan` / `gedan` (UI: Jōdan / Chūdan / Gedan).
  - **poziom w technice**, gdy definiuje technikę (`seiken-jodan-uke`, `mae-geri-chudan`);
  - **poziom w klipie** (`media[].zone`), gdy technika jest parametryzowana poziomem (`seiken-tsuki`, `shotei-uchi`);
  - efektywny poziom klipu = `media.zone ?? zone`; w technice wielopoziomowej każdy klip ma jawne `zone`, a technika nie ma `zone`;
  - poziom jest **metadaną**, nie nagłówkiem sekcji; galeria pozostaje płaska, przy więcej niż jednym poziomie dokłada wyłącznie chipy „Jōdan / Chūdan / Gedan” (domyślnie pierwszy dostępny poziom, bez „Wszystkie poziomy”), badge i aria-label; filmy i zdjęcia są razem, bez filtrów „Wszystkie / Filmy / Zdjęcia”.
- Nową technikę dopisz do `_order.json` i, jeśli ma być na egzaminie, do `levels.json`.

### Słownik

Wszystkie kategorie i hasła są w `src/content/glossary.json`. Hasło może mieć:

```json
{
  "id": "fudo",
  "term": "Fudo dachi",
  "image": "/images/glossary/stances/Fudo-Dachi.png",
  "related": [],
  "media": [{ "source": "fudo-dachi-f1.mp4", "label": "...", "alt": "..." }],
  "knowledge": { "translation": "...", "nameParts": [], "sections": [] }
}
```

Zdjęcie główne pochodzi z `public/images/glossary/...`. Filmy są opcjonalne — postawa z filmem nadal pokazuje zdjęcie na kafelku, a w modalu galeria zaczyna się od zdjęcia i przechodzi do nagrań.

## Filmy i Cloudflare R2

Filmy leżą w publicznym buckecie R2. Klucze wynikają z ID i nazwy pliku:

```text
<id>/video/<nazwa>.mp4
<id>/poster/<nazwa>.jpg
```

- **Wymiana filmu:** R2 → bucket → ścieżka → Upload → nadpisz tę samą nazwę. Kod i JSON się nie zmieniają.
- **Nowy film:** wgraj plik i dopisz pozycję do `media` w JSON.
- **Przeniesienie filmu do innej techniki:** przenieś wpis `media`; jeśli plik w R2 nadal leży przy starej technice, dopisz `"key": "<stara-technika>/video/<nazwa>.mp4"` (poster bierze się z `…/poster/`). Filmy są jedną płaską listą — brak podziału na strefy jako nagłówki; poziom (`zone`) jest metadaną klipu, sprawdź go przy przenoszeniu.
- Inwentarz wszystkich filmów: [docs/media-inventory.md](docs/media-inventory.md).
- **Poster:** wgraj `<ta sama nazwa>.jpg` do `poster/`.
- **Usunięcie:** usuń obiekt w R2 i pozycję z JSON.
- Po nadpisaniu wyczyść cache publicznej domeny; przy większej zmianie bezpieczniej zmienić nazwę pliku.

`src/content/site.json` trzyma wyłącznie publiczny `mediaBaseUrl` — bez sekretów, bez `.env.r2` i bez skryptów uploadu. Zdjęcia słownika i hero są lokalne w `public/images/`.

## Deploy

[deploy.yml](.github/workflows/deploy.yml) uruchamia testy i build, a publikuje na GitHub Pages wyłącznie z `main`. PR-y są tylko weryfikowane. Dla hostingu w podkatalogu ustaw `VITE_BASE`, np. `VITE_BASE=/karate/ npm run build`.

## Struktura kodu

- `src/content/` — cała treść do edycji.
- `src/data/` — typy, import treści i selektory.
- `src/app/`, `src/pages/`, `src/features/` — trasy, widoki i moduły UI.
- `public/images/` — lokalne zdjęcia słownika i hero.

Główny plik JS ma około 557 kB (154 kB gzip); filmy pozostają poza bundle'em.
