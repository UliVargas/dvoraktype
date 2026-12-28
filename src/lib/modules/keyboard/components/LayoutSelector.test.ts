// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";
import LayoutSelector from "./LayoutSelector.svelte";

async function setup({ open = true } = {}) {
  const onSelect = vi.fn();
  render(LayoutSelector, { current: "es-dvorak-xkb", onSelect });
  const trigger = screen.getByRole("button");
  if (open) await fireEvent.click(trigger);
  const press = (key: string) =>
    fireEvent.keyDown(document.activeElement!, { key });
  return { onSelect, trigger, press };
}

const focused = () => document.activeElement?.textContent?.trim();

describe("LayoutSelector (menu button pattern)", () => {
  it("exposes a collapsed menu button", async () => {
    const { trigger } = await setup({ open: false });
    expect(trigger.getAttribute("aria-haspopup")).toBe("menu");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("opens a menu of radio items with the current layout checked and focused", async () => {
    const { trigger } = await setup();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("menu").getAttribute("aria-labelledby")).toBe(
      trigger.id,
    );
    const items = screen.getAllByRole("menuitemradio");
    expect(items.map((i) => i.textContent?.trim())).toEqual([
      "Dvorak Español",
      "Dvorak US Int.",
      "Dvorak Latam",
    ]);
    expect(items.map((i) => i.getAttribute("aria-checked"))).toEqual([
      "true",
      "false",
      "false",
    ]);
    expect(document.activeElement).toBe(items[0]);
  });

  it("moves the focus with the arrow keys", async () => {
    const { press } = await setup();
    await press("ArrowDown");
    expect(focused()).toBe("Dvorak US Int.");
    await press("End");
    expect(focused()).toBe("Dvorak Latam");
  });

  it("keeps a mouse click from closing the menu before it lands", async () => {
    await setup();
    // fireEvent resolves to false when the default action was prevented
    expect(
      await fireEvent.mouseDown(screen.getAllByRole("menuitemradio")[2]),
    ).toBe(false);
  });

  it("stays open when focus moves inside it and closes when focus leaves", async () => {
    const { trigger } = await setup();
    const [item] = screen.getAllByRole("menuitemradio");
    await fireEvent.focusOut(trigger, { relatedTarget: item });
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    await fireEvent.focusOut(trigger, { relatedTarget: null });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });

  it("closes on Escape without changing the layout", async () => {
    const { onSelect, trigger, press } = await setup();
    await press("Escape");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("selects a layout, closes and returns the focus", async () => {
    const { onSelect, trigger } = await setup();
    await fireEvent.click(screen.getAllByRole("menuitemradio")[2]);
    expect(onSelect.mock.calls).toEqual([["latam-dvorak-xkb"]]);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger);
  });
});
