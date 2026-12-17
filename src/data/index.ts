import aboutJson from "../content/about.json";
import dojoKunJson from "../content/dojo-kun.json";
import glossaryJson from "../content/glossary.json";
import learningJson from "../content/learning.json";
import levelsJson from "../content/levels.json";
import siteJson from "../content/site.json";
import order from "../content/techniques/_order.json";
import type {
  AboutContent,
  BeltId,
  ContentSource,
  DojoKunEntry,
  GlossaryCategory,
  GlossaryCategorySource,
  GlossaryEntry,
  Guide,
  KnowledgeEntry,
  Level,
  MediaItem,
  MediaSource,
  RequirementItem,
  Technique,
  TechniqueSource,
  Zone,
} from "./types";
import { sortZones, ZONE_ALIASES } from "./zones";

export { ZONES, ZONE_LABELS, ZONE_ALIASES, zoneLabel, isZone, sortZones } from "./zones";

const techniqueModules = import.meta.glob<TechniqueSource>(
  ["../content/techniques/*.json", "!../content/techniques/_order.json"],
  { eager: true, import: "default" },
);

const mediaBaseUrl = siteJson.mediaBaseUrl.endsWith("/")
  ? siteJson.mediaBaseUrl
  : `${siteJson.mediaBaseUrl}/`;

/** `source` w JSON-ie to nazwa pliku; klucze R2 wynikają z konwencji `<id>/…`. */
const stem = (source: string) => source.replace(/\.mp4$/i, "");

/** `key` nadpisuje pełną ścieżkę obiektu w buckecie (np. po przeniesieniu do innej techniki). */
const videoKey = (id: string, item: MediaSource) =>
  item.key ?? `${id}/video/${stem(item.source)}.mp4`;

const posterKey = (id: string, item: MediaSource) =>
  item.key
    ? item.key.replace("/video/", "/poster/").replace(/\.mp4$/i, ".jpg")
    : `${id}/poster/${stem(item.source)}.jpg`;

export const toMediaItems = (
  id: string,
  media: MediaSource[] = [],
  defaultZone?: Zone,
): MediaItem[] =>
  media.map((item) => ({
    type: "video" as const,
    src: `${mediaBaseUrl}${videoKey(id, item)}`,
    poster: `${mediaBaseUrl}${posterKey(id, item)}`,
    label: item.label,
    alt: item.alt,
    ...((item.zone ?? defaultZone) ? { zone: item.zone ?? defaultZone } : {}),
    ...(item.caption ? { caption: item.caption } : {}),
  }));

const mapRequirementItem = (item: {
  type: string;
  id?: string;
  text?: string;
}): RequirementItem =>
  item.type === "technique" && item.id !== undefined
    ? { type: "technique", id: item.id }
    : item.type === "glossary" && item.id !== undefined
      ? { type: "glossary", id: item.id }
      : { type: "text", text: item.text ?? "" };

export const levels: Level[] = (levelsJson as unknown as Level[]).map(
  (level) => ({
    ...level,
    belt: level.belt as BeltId,
    fights: level.fights ?? null,
    groups: level.groups.map((group) => ({
      ...group,
      items: group.items.map(mapRequirementItem),
    })),
  }),
);

const levelNumbers = (type: "technique" | "glossary") => {
  const map = new Map<string, number[]>();
  for (const level of levels) {
    for (const group of level.groups) {
      for (const item of group.items) {
        if (item.type !== type) continue;
        const ids = map.get(item.id) ?? [];
        ids.push(level.number);
        map.set(item.id, ids);
      }
    }
  }
  for (const numbers of map.values()) numbers.sort((a, b) => a - b);
  return map;
};

const techniqueLevels = levelNumbers("technique");
const glossaryLevels = levelNumbers("glossary");

export const techniques: Technique[] = (order as string[]).map((id) => {
  const source = techniqueModules[`../content/techniques/${id}.json`];
  if (!source) throw new Error(`Brak pliku src/content/techniques/${id}.json`);
  const media = toMediaItems(source.id, source.media, source.zone);
  return {
    ...source,
    image: source.image ?? null,
    levels: techniqueLevels.get(source.id) ?? [],
    media,
    zones: sortZones(
      [...media.map((item) => item.zone), source.zone].filter(
        (zone): zone is Zone => zone !== undefined,
      ),
    ),
  };
});

export const glossary: GlossaryCategory[] = (
  glossaryJson as GlossaryCategorySource[]
).map((category) => ({
  ...category,
  entries: category.entries.map((entry) => ({
    ...entry,
    levels: glossaryLevels.get(entry.id) ?? [],
    media: toMediaItems(entry.id, entry.media),
    knowledge: entry.knowledge ?? null,
  })),
}));

export const dojoKun: DojoKunEntry[] = dojoKunJson as DojoKunEntry[];

export const about: AboutContent = aboutJson as AboutContent;

/** Treść może mieć `"sources": null` / brak listy — wystawiamy zawsze tablicę. */
const withSources = <T extends { sources: ContentSource[] | null }>(
  entry: T,
): Omit<T, "sources"> & { sources: ContentSource[] } => ({
  ...entry,
  sources: entry.sources ?? [],
});

export const guides: Guide[] = learningJson.guides.map(withSources);
export const karateHistory: (KnowledgeEntry & { period: string })[] =
  learningJson.timeline.map(withSources);
export const karateFacts: KnowledgeEntry[] =
  learningJson.facts.map(withSources);
export const feedbackConfig = learningJson.feedback;
export const heroImage = siteJson.heroImage;

export const BELT_NAMES: Record<BeltId, string> = {
  white: "Biały",
  orange: "Pomarańczowy",
  blue: "Niebieski",
  yellow: "Żółty",
  green: "Zielony",
  brown: "Brązowy",
  black: "Czarny",
};

export const CATEGORIES = [
  "Wszystkie",
  "Uderzenia",
  "Kopnięcia",
  "Bloki",
  "Pozycje",
  "Kumite",
  "Kata",
] as const;

export const getLevel = (id?: string): Level | undefined =>
  levels.find((level) => level.id === id);

export const getNeighbourLevels = (order: number) => ({
  prev: levels.find((level) => level.order === order - 1),
  next: levels.find((level) => level.order === order + 1),
});

export const getStripeCount = (level: Level): number =>
  level.stripe ? (level.stripes ?? 1) : 0;

export const getTechniqueById = (id?: string): Technique | undefined =>
  techniques.find((technique) => technique.id === id);

export const getLevelsForTechnique = (technique: Technique): Level[] =>
  levels.filter((level) => technique.levels.includes(level.number));

export const filterTechniques = (
  items: Technique[],
  category: string,
  query: string,
  levelNumber: number | null,
): Technique[] =>
  items.filter(
    (technique) =>
      (category === "Wszystkie" || technique.category === category) &&
      (levelNumber === null || technique.levels.includes(levelNumber)) &&
      `${technique.name} ${technique.japanese} ${technique.reading} ${technique.description} ${technique.aliases.join(" ")} ${technique.zones
        .map((zone) => ZONE_ALIASES[zone])
        .join(" ")}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );

export const STANCE_CATEGORY_ID = "pozycje";

export const getStanceEntries = () => {
  const category = glossary.find((c) => c.id === STANCE_CATEGORY_ID);
  return category?.entries ?? [];
};

export const filterStances = (query: string, levelNumber: number | null) => {
  const entries = getStanceEntries();
  return entries.filter((entry) => {
    const hasLevel = levelNumber === null || entry.levels.includes(levelNumber);
    const matchesQuery =
      query === "" ||
      `${entry.term} ${entry.japanese} ${entry.reading} ${entry.description}`
        .toLowerCase()
        .includes(query.toLowerCase());
    return hasLevel && matchesQuery;
  });
};

export type AtlasItem =
  | { kind: "technique"; technique: Technique }
  | { kind: "stance"; entry: GlossaryEntry; category: GlossaryCategory };

export const filterAtlas = (
  category: string,
  query: string,
  levelNumber: number | null,
): AtlasItem[] => {
  const results: AtlasItem[] = [];
  const stanceCategory = glossary.find((c) => c.id === STANCE_CATEGORY_ID);

  if (category === "Pozycje" || category === "Wszystkie") {
    const stances = filterStances(query, levelNumber);
    if (stanceCategory) {
      for (const entry of stances) {
        results.push({ kind: "stance", entry, category: stanceCategory });
      }
    }
  }

  if (category !== "Pozycje") {
    const techs = filterTechniques(techniques, category, query, levelNumber);
    for (const technique of techs) {
      results.push({ kind: "technique", technique });
    }
  }

  return results;
};

export interface GlossaryLookup {
  entry: GlossaryEntry;
  category: GlossaryCategory;
}

export const getGlossaryEntry = (id?: string): GlossaryLookup | undefined => {
  if (!id) return undefined;
  for (const category of glossary) {
    const entry = category.entries.find((item) => item.id === id);
    if (entry) return { entry, category };
  }
  return undefined;
};

export const getRelatedTechniques = (entry: GlossaryEntry): Technique[] =>
  entry.related
    .map((id) => getTechniqueById(id))
    .filter((technique): technique is Technique => technique !== undefined);
