import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const { mockUseTheme, mockSetTheme } = vi.hoisted(() => {
  const mockSetTheme = vi.fn();
  const mockUseTheme = vi.fn(() => ({
    resolvedTheme: "dark",
    setTheme: mockSetTheme,
  }));
  return { mockUseTheme, mockSetTheme };
});

vi.mock("next-themes", () => ({
  useTheme: mockUseTheme,
}));

import { ThemeToggle } from "./theme-toggle";

describe("ThemeToggle", () => {
  it("switches from dark to light when clicked", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);
    await user.click(
      screen.getByRole("button", { name: "Switch to light theme" }),
    );
    expect(mockSetTheme).toHaveBeenCalledWith("light");
  });

  it("switches from light to dark when clicked", async () => {
    // Note: mockReturnValue (not mockReturnValueOnce) — ThemeToggle's
    // hydration mount-guard causes useTheme() to be called twice per
    // render() (once pre-mount, once after the effect flips `mounted`), so
    // a "once" override is consumed by the discarded pre-mount render
    // instead of the one that actually determines the rendered label.
    mockUseTheme.mockReturnValue({
      resolvedTheme: "light",
      setTheme: mockSetTheme,
    });
    const user = userEvent.setup();
    render(<ThemeToggle />);
    await user.click(
      screen.getByRole("button", { name: "Switch to dark theme" }),
    );
    expect(mockSetTheme).toHaveBeenCalledWith("dark");
  });
});
