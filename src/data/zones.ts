import type { Zone } from "./types";

/** Kolejność poziomów; `Zone` musi pozostać podzbiorem tych wartości. */
export const ZONES = [
  "jodan",
  "chudan",
  "gedan",
  "migi",
  "hidari",
] as const satisfies readonly Zone[];

export const ZONE_LABELS: Record<Zone, string> = {
  jodan: "Jōdan",
  chudan: "Chūdan",
  gedan: "Gedan",
  migi: "Migi",
  hidari: "Hidari",
};

/** Warianty wyszukiwania (bez diakrytyków, z polskimi synonimami). */
export const ZONE_ALIASES: Record<Zone, string> = {
  jodan: "jodan jōdan yodan górna gorna",
  chudan: "chudan chūdan czudan środkowa srodkowa",
  gedan: "gedan dolna",
  migi: "strona prawa",
  hidari: "strona prawa",
};

export const zoneLabel = (zone: Zone): string => ZONE_LABELS[zone];

export const isZone = (value: unknown): value is Zone =>
  typeof value === "string" && (ZONES as readonly string[]).includes(value);

/** Stabilna kolejność: jōdan → chūdan → gedan. */
export const sortZones = (zones: Iterable<Zone>): Zone[] => {
  const present = new Set(zones);
  return ZONES.filter((zone) => present.has(zone));
};
