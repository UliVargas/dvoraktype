// @vitest-environment jsdom
import { fireEvent, render } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";
import type { LayoutVariant } from "../keyboard-types";
import { getLayoutDefinition } from "../layout-registry";
import Keyboard from "./Keyboard.svelte";
import KeyboardPanel from "./KeyboardPanel.svelte";

function setup(variant: LayoutVariant, targetChar?: string) {
  const { container } = render(Keyboard, {
    layout: getLayoutDefinition(variant).layout,
    targetChar,
  });
  return {
    hint: container.querySelector('[aria-live="polite"]')!,
    targets: [...container.querySelectorAll<HTMLElement>("[data-target]")].map(
      (key) => [key.dataset.code, key.dataset.target],
    ),
    key: (code: string) =>
      container.querySelector<HTMLElement>(`[data-code="${code}"]`)!,
  };
}

describe("Keyboard unsupported-character hint", () => {
  it.each(["¿", "¡"])("tells US International users how to type %s", (char) => {
    const { hint } = setup("us-dvorak-intl", char);
    expect(hint.textContent).toContain(
      `«${char}» no tiene una tecla directa en Dvorak US Internacional`,
    );
    expect(hint.classList.contains("sr-only")).toBe(false);
  });

  it.each([
    ["es-dvorak-xkb", "¿"],
    ["latam-dvorak-xkb", "¿"],
    ["latam-dvorak-xkb", "¡"],
    ["us-dvorak-intl", "a"],
    ["us-dvorak-intl", undefined],
  ] as const)(
    "stays empty and visually hidden for %s with %s",
    (variant, char) => {
      const { hint } = setup(variant, char);
      expect(hint.textContent?.trim()).toBe("");
      expect(hint.classList.contains("sr-only")).toBe(true);
    },
  );
});

describe("Keyboard keys", () => {
  it("fills the next key and the Shift of the other hand with their fingers", () => {
    const { targets, key } = setup("es-dvorak-xkb", "X");
    expect(targets).toEqual([
      ["KeyB", "left-index"],
      ["ShiftRight", "right-pinky"],
    ]);
    expect(key("KeyB").className).toContain("bg-finger-left-index");
  });

  it("marks nothing without a character to type", () => {
    expect(setup("es-dvorak-xkb").targets).toEqual([]);
  });

  it("presses a key down while it is held", async () => {
    const { key } = setup("es-dvorak-xkb");
    await fireEvent.keyDown(document, { code: "KeyA" });
    expect(key("KeyA").className).toContain("shadow-brutal-pressed");
    await fireEvent.keyUp(document, { code: "KeyA" });
    expect(key("KeyA").className).not.toContain("shadow-brutal-pressed");
  });
});

describe("KeyboardPanel", () => {
  it.each([
    [true, "Ocultar teclado"],
    [false, "Mostrar teclado"],
  ])("offers the other state when visible is %s", async (isVisible, label) => {
    const onToggle = vi.fn();
    const { container, getByRole } = render(KeyboardPanel, {
      layout: getLayoutDefinition("es-dvorak-xkb").layout,
      isVisible,
      onToggle,
    });
    expect(!!container.querySelector("[data-code]")).toBe(isVisible);
    await fireEvent.click(getByRole("button", { name: label }));
    expect(onToggle).toHaveBeenCalledOnce();
  });
});
