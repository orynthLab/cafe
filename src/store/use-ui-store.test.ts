import { describe, expect, it, beforeEach } from "vitest";
import { useUiStore } from "./use-ui-store";

describe("useUiStore", () => {
  beforeEach(() => {
    useUiStore.setState({ isMobileNavOpen: false });
  });

  it("starts closed", () => {
    expect(useUiStore.getState().isMobileNavOpen).toBe(false);
  });

  it("toggles open state", () => {
    useUiStore.getState().toggleMobileNav();
    expect(useUiStore.getState().isMobileNavOpen).toBe(true);
    useUiStore.getState().toggleMobileNav();
    expect(useUiStore.getState().isMobileNavOpen).toBe(false);
  });

  it("sets open state explicitly", () => {
    useUiStore.getState().setMobileNavOpen(true);
    expect(useUiStore.getState().isMobileNavOpen).toBe(true);
  });
});
