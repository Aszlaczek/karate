import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { glossary } from "@/data";
import GlossaryCard from "../GlossaryCard";
import GlossaryEntryModal from "../GlossaryEntryModal";

const category = glossary.find((item) => item.id === "pozycje")!;
const noImageCategory = glossary.find((item) => item.id === "trening-komendy")!;
const entry = (id: string) => category.entries.find((item) => item.id === id)!;

describe("filmy i zdjęcia postaw", () => {
  it("kafelek postawy z filmem pokazuje lokalne zdjęcie i znacznik filmu", () => {
    const { container } = render(<GlossaryCard entry={entry("fudo")} static />);
    const img = container.querySelector(".glossary-image img");

    expect(img).not.toBeNull();
    expect(img?.getAttribute("src")).toContain(
      "/images/glossary/stances/Fudo-Dachi.svg",
    );
    expect(img?.getAttribute("alt")).toBe("Fudo dachi");
    expect(container.querySelector(".media-card-play")).not.toBeNull();
  });

  it("kafelek opakowuje treść w .glossary-body", () => {
    const { container } = render(<GlossaryCard entry={entry("fudo")} static />);

    expect(container.querySelector(".glossary-body")).not.toBeNull();
  });

  it("postawa z filmem otwiera galerię ze zdjęciem jako pierwszym slajdem", () => {
    const { container } = render(
      <GlossaryEntryModal
        entry={entry("fudo")}
        category={category}
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByText("1 / 2")).toBeInTheDocument();
    expect(container.querySelector(".media-gallery")).not.toBeNull();
    expect(
      container.querySelector("img.technique-media")?.getAttribute("src"),
    ).toContain("/images/glossary/stances/Fudo-Dachi.svg");
    expect(container.querySelector("img.glossary-photo")).toBeNull();
  });

  it("galeria postawy zawiera zdjęcie i wszystkie filmy", () => {
    render(
      <GlossaryEntryModal
        entry={entry("kokutsu")}
        category={category}
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByText("1 / 4")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Kokutsu dachi — zdjęcie" }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("button", { name: /Kokutsu dachi — .* — film/ }),
    ).toHaveLength(3);
  });

  it("postawa bez filmu zostaje przy jednym zdjęciu w modalu", () => {
    const { container } = render(
      <GlossaryEntryModal
        entry={entry("seiza")}
        category={category}
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByRole("img", { name: "Seiza" })).toBeInTheDocument();
    expect(container.querySelector("img.glossary-photo")).not.toBeNull();
    expect(container.querySelector(".media-gallery")).toBeNull();
  });

  it("hasło bez zdjęcia i filmu pokazuje placeholder", () => {
    const { container } = render(
      <GlossaryEntryModal
        entry={noImageCategory.entries.find((item) => item.id === "kihon")!}
        category={noImageCategory}
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByText(/Wymowa:/)).toBeInTheDocument();
    expect(container.querySelector("img.glossary-photo")).toBeNull();
    expect(
      container.querySelector(".glossary-visual-placeholder"),
    ).not.toBeNull();
  });
});
