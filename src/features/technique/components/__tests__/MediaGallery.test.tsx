import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { MediaItem } from "@/data/types";
import MediaGallery from "../MediaGallery";

const PLACEHOLDER_ALT = "Wideo — przykład do zastąpienia nagraniem z dojo";

const items: MediaItem[] = [
  {
    type: "video",
    src: "/videos/test.mp4",
    label: "Film poglądowy",
    poster: "/images/test-poster.jpg",
    alt: PLACEHOLDER_ALT,
  },
  {
    type: "image",
    src: "/images/test-front.jpg",
    label: "Widok z przodu",
    alt: "Zdjęcie ustawienia dłoni",
  },
];

describe("MediaGallery", () => {
  it("nie pokazuje informacji o placeholderze jako widocznego podpisu, tylko jako alt/aria-label", () => {
    render(<MediaGallery items={items} title="Seiken" />);

    expect(screen.queryByText(PLACEHOLDER_ALT)).not.toBeInTheDocument();
    expect(screen.getAllByLabelText(PLACEHOLDER_ALT).length).toBeGreaterThan(0);
  });

  it("oznacza każdą miniaturę jako film albo zdjęcie", () => {
    render(<MediaGallery items={items} title="Seiken" />);

    expect(screen.getAllByText("▶ Film")).toHaveLength(1);
    expect(screen.getAllByText("▣ Zdjęcie")).toHaveLength(1);
  });

  it("pokazuje film i zdjęcie razem, bez filtrów rodzaju „Wszystkie / Filmy / Zdjęcia”", () => {
    render(<MediaGallery items={items} title="Seiken" />);

    expect(screen.queryByRole("button", { name: "Wszystkie" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Filmy" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Zdjęcia" })).not.toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Rodzaj materiału" })).not.toBeInTheDocument();

    expect(screen.getAllByText("▶ Film")).toHaveLength(1);
    expect(screen.getAllByText("▣ Zdjęcie")).toHaveLength(1);
  });

  it("pokazuje podpis tylko wtedy, gdy został wyraźnie ustawiony", () => {
    const withCaption: MediaItem[] = [{ ...items[1], caption: "Poprawny podpis ujęcia" }];
    render(<MediaGallery items={withCaption} title="Seiken" />);

    expect(screen.getByText("Poprawny podpis ujęcia")).toBeInTheDocument();
  });

  it("pokazuje jedną płaską listę bez podziału na strefy i przechodzi strzałkami", () => {
    const many: MediaItem[] = [
      { ...items[0], src: "/videos/a.mp4", label: "A f1" },
      { ...items[0], src: "/videos/b.mp4", label: "B f1" },
      { ...items[0], src: "/videos/c.mp4", label: "C f1" },
    ];
    render(<MediaGallery items={many} title="Waza" />);

    expect(screen.queryByText("Jōdan — strefa górna")).not.toBeInTheDocument();
    expect(screen.queryByText("Chūdan — strefa środkowa")).not.toBeInTheDocument();
    expect(screen.queryByText("Gedan — strefa dolna")).not.toBeInTheDocument();
    expect(screen.queryByText("Bez strefy")).not.toBeInTheDocument();

    const list = screen.getByRole("group", { name: "Wybierz ujęcie" });
    expect(screen.getByRole("button", { name: "A f1 — film" })).toHaveAttribute("aria-pressed", "true");

    fireEvent.keyDown(list, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "B f1 — film" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.keyDown(list, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "C f1 — film" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.keyDown(list, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "A f1 — film" })).toHaveAttribute("aria-pressed", "true");
  });

  it("nie pokazuje filtra poziomu, gdy technika ma jeden lub zero poziomów", () => {
    const many: MediaItem[] = [
      { ...items[0], src: "/videos/a.mp4", label: "A f1" },
      { ...items[0], src: "/videos/b.mp4", label: "B f1" },
    ];
    render(<MediaGallery items={many} title="Waza" />);
    expect(screen.queryByRole("group", { name: "Poziom techniki" })).not.toBeInTheDocument();

    const oneZone: MediaItem[] = [{ ...items[0], zone: "jodan" }];
    render(<MediaGallery items={oneZone} title="Waza" />);
    expect(screen.queryByRole("group", { name: "Poziom techniki" })).not.toBeInTheDocument();
    expect(screen.getAllByText("Jōdan").length).toBeGreaterThan(0);
  });

  it("Poziomy: płaska lista + filtr, nie sekcje; badge i aria-label z poziomem", () => {
    const zoned: MediaItem[] = [
      { ...items[0], src: "/videos/j.mp4", label: "Jōdan f1", zone: "jodan" },
      { ...items[0], src: "/videos/c.mp4", label: "Chūdan f1", zone: "chudan" },
      { ...items[0], src: "/videos/g.mp4", label: "Gedan f1", zone: "gedan" },
    ];
    render(<MediaGallery items={zoned} title="Waza" />);

    expect(screen.getByRole("group", { name: "Poziom techniki" })).toBeInTheDocument();
    expect(screen.queryByText("Jōdan — strefa górna")).not.toBeInTheDocument();
    expect(screen.queryByText("Chūdan — strefa środkowa")).not.toBeInTheDocument();
    expect(screen.queryByText("Gedan — strefa dolna")).not.toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Jōdan f1 — film, poziom Jōdan" })).toBeInTheDocument();
    expect(screen.getAllByText("Jōdan").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Jōdan" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Chūdan" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "Gedan" })).toHaveAttribute("aria-pressed", "false");
    // domyślnie Jōdan: pozostałe poziomy są ukryte, ale nie ma „Wszystkie poziomy”
    expect(screen.queryByRole("button", { name: "Chūdan f1 — film, poziom Chūdan" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Gedan f1 — film, poziom Gedan" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Gedan" }));
    expect(screen.queryByRole("button", { name: "Jōdan f1 — film, poziom Jōdan" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Chūdan f1 — film, poziom Chūdan" })).not.toBeInTheDocument();
    const g = screen.getByRole("button", { name: "Gedan f1 — film, poziom Gedan" });
    expect(g).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("1 / 1")).toBeInTheDocument();

    const list = screen.getByRole("group", { name: "Wybierz ujęcie" });
    fireEvent.keyDown(list, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "Gedan f1 — film, poziom Gedan" })).toHaveAttribute("aria-pressed", "true");

    expect(screen.queryByRole("button", { name: "Wszystkie poziomy" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Wszystkie" })).not.toBeInTheDocument();
  });
});
