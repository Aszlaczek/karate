export type BeltId =
  | "white"
  | "orange"
  | "blue"
  | "yellow"
  | "green"
  | "brown"
  | "black";

export type RequirementItem =
  | { type: "technique"; id: string }
  | { type: "glossary"; id: string }
  | { type: "text"; text: string };

export interface RequirementGroup {
  title: string;
  items: RequirementItem[];
}

export interface Level {
  id: string;
  kyu: string;
  number: number;
  order: number;
  belt: BeltId;
  color: string;
  stripe: string | null;
  stripes?: number;
  level: string;
  time: string;
  intro: string;
  fights: number | null;
  groups: RequirementGroup[];
}

export interface TechniqueKnowledge {
  translation: string;
  nameParts: { term: string; polish: string }[];
  sections: { title: string; body: string }[];
  note?: string;
}

/** Typ materiału w galerii — rozróżnia filmy i zdjęcia w UI. */
export type MediaKind = "video" | "image";

/** Strefa ciała rozpoznana z nazwy pliku; brak oznaczenia oznacza brak pola. */
export type MediaZone = "jodan" | "chudan" | "gedan";

/** Wpis w JSON-ie: tylko nazwa pliku i opis, bez adresów URL. */
export interface MediaSource {
  source: string;
  label: string;
  alt: string;
  zone?: MediaZone;
  caption?: string;
}

export interface MediaItem {
  type: MediaKind;
  /** Ścieżka od "/" w public/ lub pełny adres URL. */
  src: string;
  /** Opcjonalna strefa: jōdan, chūdan albo gedan. */
  zone?: MediaZone;
  /** Krótka etykieta miniaturki (nie jest opisem dla czytnika ekranu). */
  label: string;
  /** Miniatura filmu — dzięki niej galeria nie ładuje kilku filmów naraz. */
  poster?: string;
  /** Opcjonalny, widoczny podpis pod odtwarzaczem. */
  caption?: string;
  /** Opis dla czytnika ekranu (`alt` obrazu / `aria-label` wideo). */
  alt?: string;
}

/** Technika w pliku źródłowym: karta, wiedza i filmy w jednym miejscu. */
export interface TechniqueSource {
  id: string;
  name: string;
  japanese: string;
  reading: string;
  category: string;
  description: string;
  tags: string[];
  focus: string;
  aliases: string[];
  image?: string | null;
  media: MediaSource[];
  knowledge: TechniqueKnowledge;
}

/** Technika w aplikacji: poziomy i URL-e mediów są wyliczane przy imporcie. */
export interface Technique extends Omit<TechniqueSource, "image" | "media"> {
  image: string | null;
  levels: number[];
  media: MediaItem[];
}

export interface GlossaryEntrySource {
  id: string;
  term: string;
  japanese: string;
  reading: string;
  description: string;
  image: string | null;
  related: string[];
  media?: MediaSource[];
  knowledge?: TechniqueKnowledge;
}

export interface GlossaryEntry extends Omit<
  GlossaryEntrySource,
  "media" | "knowledge"
> {
  levels: number[];
  media: MediaItem[];
  knowledge: TechniqueKnowledge | null;
}

export interface GlossaryCategorySource {
  id: string;
  name: string;
  description: string;
  entries: GlossaryEntrySource[];
  sources?: ContentSource[];
}

export interface GlossaryCategory extends Omit<
  GlossaryCategorySource,
  "entries"
> {
  entries: GlossaryEntry[];
}

export interface DojoKunEntry {
  japanese: string;
  reading: string;
  polish: string;
}

export interface ContentSource {
  title: string;
  url: string;
}

export interface Guide {
  id: string;
  title: string;
  tag: string;
  intro: string;
  equipment: string;
  steps: { title: string; body: string }[];
  note: string;
  sources: ContentSource[] | null;
}

export interface KnowledgeEntry {
  id: string;
  title: string;
  body: string;
  sources: ContentSource[] | null;
}
