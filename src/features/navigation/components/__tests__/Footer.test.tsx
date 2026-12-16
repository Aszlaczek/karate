import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import Footer from "../Footer";

describe("stopka", () => {
  it("wskazuje właściciela projektu", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    );

    expect(screen.getByText("© 2026 Adrian Wzorek.")).toBeInTheDocument();
  });
});
