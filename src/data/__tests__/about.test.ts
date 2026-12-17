import { describe, expect, it } from "vitest";
import { about } from "@/data";

describe("dane strony O nas", () => {
  it("ma siedem niezależnych lokalizacji i źródło grafiku", () => {
    expect(about.locations.map((location) => location.name)).toEqual([
      "Lidzbark Warmiński",
      "Bartoszyce",
      "Sępopol",
      "Korsze",
      "Reszel",
      "Górowo Iławeckie",
      "Bisztynek",
    ]);
    expect(new Set(about.locations.map((location) => location.id)).size).toBe(
      7,
    );

    for (const location of about.locations) {
      expect(location.venue).toBeTruthy();
      expect(location.days).toBeTruthy();
      expect(location.time).toBeTruthy();
      expect(
        location.address === null || typeof location.address === "string",
      ).toBe(true);
    }

    expect(about.locationSources.length).toBeGreaterThan(0);
  });

  it("ma cztery osoby z kompletem danych i unikalnymi zdjęciami", () => {
    expect(about.people).toHaveLength(4);
    expect(new Set(about.people.map((person) => person.id)).size).toBe(4);
    expect(new Set(about.people.map((person) => person.image)).size).toBe(4);

    for (const person of about.people) {
      expect(person.name).toBeTruthy();
      expect(person.role).toBeTruthy();
      expect(person.rank).toMatch(/^\d DAN$/);
      expect(person.belt).toMatch(/^Czarny pas od ponad (\d+ lat|roku)$/);
      expect(person.description).toBeTruthy();
      expect(person.image).toMatch(/^\/images\/about\/[a-z0-9-]+\.jpg$/);
      expect(person.imageAlt).toBeTruthy();
    }
  });
});
