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

const ZONES = ["jodan", "chudan", "gedan", "migi", "hidari"];

const expectValidMedia = (id: string, media: MediaSource[]) => {
  const sources = media.map((item) => item.source);
  expect(new Set(sources).size).toBe(sources.length);
  for (const item of media) {
    expect(item.source, `${id}: source`).toMatch(mediaSource);
    expect(item.source, `${id}: source bez ścieżki`).not.toContain("/");
    expect(item.label, `${id}: label`).toBeTruthy();
    expect(item.alt, `${id}: alt`).toBeTruthy();
    if (item.zone !== undefined)
      expect(ZONES, `${id}: zone`).toContain(item.zone);
    if (item.key !== undefined)
      expect(item.key, `${id}: key`).toMatch(mediaKey);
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
    expect(entryIds).toHaveLength(70);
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

  it("strefa jest jawnym wymiarem, a nie grupą w galerii", () => {
    const item = { source: "x-f1.mp4", label: "X", alt: "X" };

    const [inherited] = toMediaItems("wlasciciel", [item], "jodan");
    expect(inherited.zone).toBe("jodan");

    const [override] = toMediaItems(
      "wlasciciel",
      [{ ...item, zone: "gedan" }],
      "jodan",
    );
    expect(override.zone).toBe("gedan");

    const [none] = toMediaItems("wlasciciel", [item]);
    expect(none).not.toHaveProperty("zone");
  });

  it("klucz key i strefa działają niezależnie", () => {
    const base = readJson("../../content/site.json").mediaBaseUrl.replace(
      /\/?$/,
      "/",
    );
    const [item] = toMediaItems("wlasciciel", [
      {
        source: "x-f1.mp4",
        key: "inna-technika/video/x-f1.mp4",
        label: "X",
        alt: "X",
        zone: "gedan",
      },
    ]);
    expect(item.src).toBe(`${base}inna-technika/video/x-f1.mp4`);
    expect(item.poster).toBe(`${base}inna-technika/poster/x-f1.jpg`);
    expect(item.zone).toBe("gedan");
  });

  it("strefy technik są spójne i poprawnie wyliczane", () => {
    for (const t of techniqueSources) {
      const media = t.media ?? [];
      if (t.zone !== undefined)
        expect(ZONES, `${t.id}: zone`).toContain(t.zone);

      for (const m of media) {
        if (m.zone !== undefined && t.zone !== undefined)
          expect(m.zone, `${t.id}/${m.source}: sprzeczna strefa`).toBe(t.zone);
      }

      const effective = media.map((m) => m.zone ?? t.zone).filter(Boolean);
      if (new Set(effective).size > 1) {
        expect(
          t.zone,
          `${t.id}: technique.zone w wielopoziomowej technice`,
        ).toBeUndefined();
        for (const m of media)
          expect(
            m.zone,
            `${t.id}/${m.source}: brak jawnej strefy`,
          ).toBeDefined();
      }
    }

    const seikenJodan = getTechniqueById("seiken-jodan-uke");
    expect(seikenJodan?.zone).toBe("jodan");
    expect(seikenJodan?.zones).toEqual(["jodan"]);
    expect(seikenJodan?.media.every((m) => m.zone === "jodan")).toBe(true);

    const seikenTsuki = getTechniqueById("seiken-tsuki");
    expect(seikenTsuki?.zone).toBeUndefined();
    expect(seikenTsuki?.zones).toEqual(["jodan", "chudan", "gedan"]);

    const maeChudan = getTechniqueById("mae-geri-chudan");
    expect(maeChudan?.zone).toBe("chudan");
    expect(maeChudan?.zones).toEqual(["chudan"]);

    const seikenAgo = getTechniqueById("seiken-ago-uchi");
    expect(seikenAgo?.zone).toBeUndefined();
    expect(seikenAgo?.zones).toEqual([]);
  });

  it("wyszukiwanie rozumie strefę techniki", () => {
    const ids = (query: string) =>
      filterTechniques(techniques, "Wszystkie", query, null).map((t) => t.id);

    expect(ids("jodan")).toContain("seiken-jodan-uke");
    expect(ids("jodan")).toContain("seiken-tsuki");
    expect(ids("jōdan")).toContain("seiken-jodan-uke");
    expect(ids("górna")).toContain("seiken-jodan-uke");
    expect(ids("chudan")).toContain("mae-geri-chudan");
    expect(ids("środkowa")).toContain("mae-geri-chudan");
    expect(ids("gedan")).toContain("seiken-gedan-barai");
    expect(ids("dolna")).toContain("seiken-gedan-barai");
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
