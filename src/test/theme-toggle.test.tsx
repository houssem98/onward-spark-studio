import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { THEME_INIT, ThemeToggle } from "@/components/ThemeToggle";

const html = document.documentElement;
// Node 25's own localStorage global has no backing file here and shadows jsdom's.
const store = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => store.set(k, v),
  clear: () => store.clear(),
});

describe("theme toggle", () => {
  afterEach(() => {
    html.classList.remove("dark");
    localStorage.clear();
  });

  it("switches the page to dark and back, and remembers the choice", () => {
    render(<ThemeToggle />);
    const button = screen.getByRole("button", { name: "Dark theme" });
    expect(button).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(button);
    expect(html).toHaveClass("dark");
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(localStorage.getItem("theme")).toBe("dark");

    fireEvent.click(button);
    expect(html).not.toHaveClass("dark");
    expect(localStorage.getItem("theme")).toBe("light");
  });

  it("applies a saved dark choice before the app renders, and only that", () => {
    new Function(THEME_INIT)();
    expect(html).not.toHaveClass("dark");
    localStorage.setItem("theme", "dark");
    new Function(THEME_INIT)();
    expect(html).toHaveClass("dark");
    render(<ThemeToggle />);
    expect(screen.getByRole("button", { name: "Dark theme" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("runs the saved choice in the document head and prints light", () => {
    const root = readFileSync(join(process.cwd(), "src/routes/__root.tsx"), "utf8");
    expect(root).toMatch(/<head>[\s\S]*__html: THEME_INIT[\s\S]*<\/head>/);
    const css = readFileSync(join(process.cwd(), "src/styles.css"), "utf8");
    expect(css).toMatch(/@media screen \{\s*\.dark \{/);
  });
});
