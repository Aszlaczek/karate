import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AboutPage from "@/pages/AboutPage";

describe("O nas", () => {
  it("pokazuje siedem sekcji i statyczne karty osób bez otwierania szczegółów", () => {
    render(<AboutPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: /O nas/i }),
    ).toBeInTheDocument();

    for (const place of [
      "Lidzbark Warmiński",
      "Bartoszyce",
      "Sępopol",
      "Korsze",
      "Reszel",
      "Górowo Iławeckie",
      "Bisztynek",
    ]) {
      expect(screen.getByRole("article", { name: place })).toBeInTheDocument();
    }

    expect(screen.getAllByText("poniedziałek i czwartek")).toHaveLength(2);
    expect(screen.getAllByText("wtorek i piątek")).toHaveLength(2);
    expect(screen.getAllByText("poniedziałek i środa")).toHaveLength(2);
    expect(screen.getByText("środa")).toBeInTheDocument();
    expect(screen.getByText("17:30")).toBeInTheDocument();
    expect(
      screen.getByText("16:00 (grupa dzieci), 17:00 (grupa starsza)"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Liceum Ogólnokształcące, ul. Krasickiego 4"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Szkoła Podstawowa w Bisztynku"),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: "Strona klubowa" }),
    ).toHaveAttribute("href", "https://karate.bartoszyce.info.pl");
    expect(
      screen.getByRole("link", { name: /zapisy i harmonogram/i }),
    ).toHaveAttribute("href", "https://karate.bartoszyce.info.pl/zapisy");

    expect(
      screen.getByRole("article", { name: "Adrian Wzorek" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("article", { name: "Oliwia Wziątek" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("article", { name: "Michalina Kowalewska" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("article", { name: "Renata Kwaśniewska" }),
    ).toBeInTheDocument();

    expect(screen.getAllByText("Demonstratorka technik")).toHaveLength(2);
    expect(screen.getByText("Konsultantka ds. techniki")).toBeInTheDocument();
    expect(screen.getAllByText("1 DAN")).toHaveLength(3);
    expect(screen.getByText("3 DAN")).toBeInTheDocument();
    expect(screen.getByText("Czarny pas od ponad 5 lat")).toBeInTheDocument();
    expect(screen.getAllByText("Czarny pas od ponad roku")).toHaveLength(2);
    expect(screen.getByText("Czarny pas od ponad 8 lat")).toBeInTheDocument();
    expect(screen.getByAltText("Adrian Wzorek")).toBeInTheDocument();

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Poznaj|Zobacz hasło|Otwórz/i),
    ).not.toBeInTheDocument();
  });
});
