import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  filterTechniques,
  getTechniqueById,
  glossary,
  levels,
  techniques,
  toMediaItems,
} from "@/data";
import type {
  GlossaryCategorySource,
  MediaSource,
  TechniqueSource,
} from "@/data/types";

const here = dirname(fileURLToPath(import.meta.url));
const content = join(here, "../../content");
const readJson = (path: string) =>
  JSON.parse(readFileSync(join(here, path), "utf8"));
const publicFile = (path: string) =>
  join(here, "../../../public", path.replace(/^\//, ""));

const order = readJson("../../content/techniques/_order.json") as string[];
const techniqueFiles = readdirSync(join(content, "techniques"))
  .filter((file) => file.endsWith(".json") && file !== "_order.json")
  .map((file) => file.replace(/\.json$/, ""));
const techniqueSources = order.map(
  (id) => readJson(`../../content/techniques/${id}.json`) as TechniqueSource,
);
const categories = readJson(
  "../../content/glossary.json",
) as GlossaryCategorySource[];
const levelSource = readJson("../../content/levels.json") as {
  number: number;
  groups: { items: { type: string; id?: string }[] }[];
}[];

const mediaSource = /^[a-z0-9][a-z0-9._-]*\.mp4$/;

const mediaKey = /^[a-z0-9][a-z0-9._-]*\/video\/[a-z0-9][a-z0-9._-]*\.mp4$/;

const expectValidMedia = (id: string, media: MediaSource[]) => {
  const sources = media.map((item) => item.source);
  expect(new Set(sources).size).toBe(sources.length);
  for (const item of media) {
    expect(item.source, `${id}: source`).toMatch(mediaSource);
    expect(item.source, `${id}: source bez ścieżki`).not.toContain("/");
    expect(item.label, `${id}: label`).toBeTruthy();
    expect(item.alt, `${id}: alt`).toBeTruthy();
    expect(item, `${id}: brak pola zone`).not.toHaveProperty("zone");
    if (item.key !== undefined) expect(item.key, `${id}: key`).toMatch(mediaKey);
  }
};

describe("jedno źródło treści", () => {
  it("kolejność technik zgadza się z plikami", () => {
    expect([...order].sort()).toEqual([...techniqueFiles].sort());
    expect(new Set(order).size).toBe(order.length);
  });

  it("każda technika ma kartę, wiedzę i filmy w jednym pliku", () => {
    for (const technique of techniqueSources) {
      expect(technique.id).toBeTruthy();
      expect(technique.knowledge.sections.length).toBeGreaterThanOrEqual(2);
      expect(technique).not.toHaveProperty("levels");
      expect(technique).not.toHaveProperty("infographic");
      expect(Array.isArray(technique.media)).toBe(true);
      expectValidMedia(technique.id, technique.media ?? []);
      if (technique.image)
        expect(existsSync(publicFile(technique.image)), technique.image).toBe(
          true,
        );
    }
  });

  it("słownik ma unikalne kategorie i hasła", () => {
    const categoryIds = categories.map((category) => category.id);
    const entryIds = categories.flatMap((category) =>
      category.entries.map((entry) => entry.id),
    );
    expect(categories).toHaveLength(8);
    expect(new Set(categoryIds).size).toBe(categoryIds.length);
    expect(entryIds).toHaveLength(67);
    expect(new Set(entryIds).size).toBe(entryIds.length);
  });

  it("każde hasło ma poprawne zdjęcie i filmy", () => {
    for (const category of categories) {
      for (const entry of category.entries) {
        expect(entry).not.toHaveProperty("levels");
        if (entry.image)
          expect(existsSync(publicFile(entry.image)), entry.image).toBe(true);
        expectValidMedia(entry.id, entry.media ?? []);
      }
    }
  });

  it("poziomy wskazują wyłącznie istniejące techniki i hasła", () => {
    const techniqueIds = new Set(order);
    const glossaryIds = new Set(
      categories.flatMap((category) =>
        category.entries.map((entry) => entry.id),
      ),
    );
    expect(levelSource).toHaveLength(16);
    for (const level of levelSource) {
      for (const group of level.groups) {
        for (const item of group.items) {
          if (item.type === "technique")
            expect(techniqueIds.has(item.id!)).toBe(true);
          if (item.type === "glossary")
            expect(glossaryIds.has(item.id!)).toBe(true);
        }
      }
    }
  });

  it("adres R2 jest publiczny i poprawny", () => {
    const site = readJson("../../content/site.json") as {
      mediaBaseUrl: string;
    };
    expect(site.mediaBaseUrl).toMatch(/^https:\/\/[^/]+\/$/);
  });
});

describe("dane w aplikacji", () => {
  it("wylicza URL-e i postery z konwencji kluczy", () => {
    for (const technique of techniques) {
      for (const item of technique.media) {
        expect(item.src).toMatch(/^https:\/\/[^/]+\/.+\/video\/.+\.mp4$/);
        expect(item.poster).toMatch(/^https:\/\/[^/]+\/.+\/poster\/.+\.jpg$/);
      }
    }
  });

  it("key wskazuje inny obiekt w R2, poster pochodzi z tej samej ścieżki", () => {
    const item = { source: "x-f1.mp4", label: "X", alt: "X" };
    const mediaBaseUrl = readJson("../../content/site.json") as {
      mediaBaseUrl: string;
    };
    const base = mediaBaseUrl.mediaBaseUrl.replace(/\/?$/, "/");

    const [override] = toMediaItems("wlasciciel", [
      { ...item, key: "inna-technika/video/x-f1.mp4" },
    ]);
    expect(override.src).toBe(`${base}inna-technika/video/x-f1.mp4`);
    expect(override.poster).toBe(`${base}inna-technika/poster/x-f1.jpg`);
    expect(override).not.toHaveProperty("zone");

    const [conventional] = toMediaItems("wlasciciel", [item]);
    expect(conventional.src).toBe(`${base}wlasciciel/video/x-f1.mp4`);
    expect(conventional.poster).toBe(`${base}wlasciciel/poster/x-f1.jpg`);
  });

  it("poziomy są wyliczane z levels.json", () => {
    expect(getTechniqueById("mae-geri-chudan")?.levels).toEqual([9]);
    const fudo = glossary
      .find((category) => category.id === "pozycje")
      ?.entries.find((entry) => entry.id === "fudo");
    expect(fudo?.levels).toEqual([0, 9, 10]);
    expect(levels.filter((level) => level.number === 9)).toHaveLength(1);
  });

  it("postawa używa lokalnego zdjęcia i ma osobne filmy", () => {
    const fudo = glossary
      .find((category) => category.id === "pozycje")
      ?.entries.find((entry) => entry.id === "fudo");
    expect(fudo?.image).toBe("/images/glossary/stances/Fudo-Dachi.svg");
    expect(fudo?.media).toHaveLength(1);
    expect(fudo?.media[0].src).toContain("/fudo/video/fudo-dachi-f1.mp4");
  });

  it("seiza nie ma filmów, a haishu nie dziedziczy filmów techniki", () => {
    const entries = glossary.flatMap((category) => category.entries);
    expect(entries.find((entry) => entry.id === "seiza")?.media).toEqual([]);
    expect(entries.find((entry) => entry.id === "haishu")?.media).toEqual([]);
  });

  it("wyszukiwarka technik uwzględnia aliasy", () => {
    const found = filterTechniques(
      techniques,
      "Wszystkie",
      "mae-geri chudan",
      null,
    );
    expect(found.some((technique) => technique.id === "mae-geri-chudan")).toBe(
      true,
    );
  });
});
