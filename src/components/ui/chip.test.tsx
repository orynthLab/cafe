// src/components/ui/chip.test.tsx
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Chip } from "./chip";

describe("Chip", () => {
  it("calls onClick when clicked", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Chip onClick={onClick}>Spicy</Chip>);
    await user.click(screen.getByText("Spicy"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("calls onClick when activated via keyboard", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Chip onClick={onClick}>Spicy</Chip>);
    screen.getByRole("button", { name: "Spicy" }).focus();
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("calls onRemove without triggering onClick", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onRemove = vi.fn();
    render(
      <Chip onClick={onClick} onRemove={onRemove}>
        Spicy
      </Chip>,
    );
    await user.click(screen.getByRole("button", { name: "Remove" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("reflects selected state via aria-pressed", () => {
    render(
      <Chip onClick={() => {}} selected>
        Spicy
      </Chip>,
    );
    expect(screen.getByRole("button", { name: "Spicy" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("calls onRemove and not onClick when Remove button is activated via keyboard", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onRemove = vi.fn();
    render(
      <Chip onClick={onClick} onRemove={onRemove}>
        Spicy
      </Chip>,
    );
    screen.getByRole("button", { name: "Remove" }).focus();
    await user.keyboard("{Enter}");
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });
});
