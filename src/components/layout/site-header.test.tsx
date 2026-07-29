// src/components/layout/site-header.test.tsx
import { describe, expect, it, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SiteHeader } from "./site-header";
import { useUiStore } from "@/store/use-ui-store";

describe("SiteHeader", () => {
  beforeEach(() => {
    useUiStore.setState({ isMobileNavOpen: false });
  });

  it("renders the desktop nav links", () => {
    render(<SiteHeader />);
    expect(screen.getByRole("link", { name: "Menu" })).toHaveAttribute(
      "href",
      "/menu",
    );
    expect(screen.getByRole("link", { name: "Reservations" })).toHaveAttribute(
      "href",
      "/reservations",
    );
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute(
      "href",
      "/about",
    );
    expect(screen.getByRole("link", { name: "Contact" })).toHaveAttribute(
      "href",
      "/contact",
    );
  });

  it("opens the mobile nav in the store when the menu button is clicked", async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);

    expect(useUiStore.getState().isMobileNavOpen).toBe(false);
    await user.click(
      screen.getByRole("button", { name: "Open navigation menu" }),
    );
    expect(useUiStore.getState().isMobileNavOpen).toBe(true);
  });
});
