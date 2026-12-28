// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";
import { TypingEngine } from "../client/typing-engine.svelte";
import type { TypingStats } from "../typing-types";
import TypingArea from "./TypingArea.svelte";

function setup(text: string) {
  const onComplete = vi.fn<(stats: TypingStats) => void>();
  let engine = new TypingEngine(text, onComplete);
  const props = () => ({
    session: engine.session,
    onType: (typed: string) => engine.type(typed),
  });
  const { container, rerender } = render(TypingArea, props());
  const input = screen.getByRole<HTMLInputElement>("textbox");
  return {
    container,
    input,
    onComplete,
    index: () => engine.session.currentIndex,
    stats: () => engine.stats,
    live: () => screen.getByRole("status").textContent?.trim(),
    // What the browser does: the value lands in the input, then the event fires
    type: async (value: string, init: InputEventInit = {}) => {
      input.value = value;
      await fireEvent(
        input,
        new InputEvent("input", { bubbles: true, ...init }),
      );
    },
    load: async (next: string) => {
      engine = new TypingEngine(next, onComplete);
      await rerender(props());
    },
  };
}

describe("TypingArea input handling", () => {
  it("accepts a composed character delivered as plain input after a Dead keydown", async () => {
    // Linux/XKB can deliver "á" as a normal input event right after keydown "Dead"
    const { input, index, onComplete, type } = setup("á");
    await fireEvent.keyDown(input, { key: "Dead" });
    await type("á");
    expect(index()).toBe(1);
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it("ignores input while composing and processes the composed text once at the end", async () => {
    const { input, index, onComplete, type } = setup("é");
    await fireEvent.compositionStart(input);
    await type("´", { isComposing: true });
    expect(index()).toBe(0);

    input.value = "é";
    await fireEvent.compositionEnd(input, { data: "é" });
    expect(index()).toBe(1);

    // Some browsers fire one more input event after compositionend
    await fireEvent.input(input);
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it("types the composed text from compositionend when the input is already empty", async () => {
    const { input, index, onComplete } = setup("ü");
    await fireEvent.compositionStart(input);
    input.value = "";
    await fireEvent(
      input,
      new CompositionEvent("compositionend", { data: "ü" }),
    );
    expect(index()).toBe(1);
    await fireEvent.input(input);
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it("processes pasted text in order and completes exactly once", async () => {
    const { index, onComplete, type } = setup("hola");
    await type("hola mundo");
    expect(index()).toBe(4);
    expect(onComplete).toHaveBeenCalledOnce();
    expect(onComplete.mock.calls[0][0].correctChars).toBe(4);
  });

  it("keeps the live stats equal to the final stats after the text is finished", async () => {
    const { onComplete, stats, type } = setup("ab");
    await type("ab");
    const [final] = onComplete.mock.calls[0];
    expect(stats()).toEqual(final);

    await new Promise((r) => setTimeout(r, 20));
    await type("xyz");
    expect(stats()).toEqual(final);
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it("starts afresh with a new session, dropping what was being typed", async () => {
    const { input, index, load, onComplete, type } = setup("ab");
    input.value = "x";
    await load("cd");
    expect(input.value).toBe("");
    expect(document.activeElement).toBe(input);
    await type("cd");
    expect(index()).toBe(2);
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it("moves the cursor as you type and removes it once the text is finished", async () => {
    const { container, type } = setup("ab");
    const cursorIndex = () =>
      [...container.querySelectorAll("[data-char-state]")].findIndex((c) =>
        c.querySelector(".animate-cursor-blink"),
      );
    expect(cursorIndex()).toBe(0);
    await type("a");
    expect(cursorIndex()).toBe(1);
    await type("b");
    expect(cursorIndex()).toBe(-1);
  });

  it("matches decomposed (NFD) input", async () => {
    const { onComplete, type } = setup("ó");
    await type("o\u0301");
    expect(onComplete).toHaveBeenCalledOnce();
  });
});

describe("TypingArea accessibility", () => {
  it("exposes the text to type to screen readers", () => {
    const { container, input } = setup("ab");
    const id = input.getAttribute("aria-describedby")!.split(" ")[0];
    expect(container.querySelector(`[id="${id}"]`)?.textContent?.trim()).toBe(
      "Texto a escribir: ab",
    );
  });

  it("announces a repeated error again by counting errors", async () => {
    const { live, type } = setup("ab");
    await type("x");
    const first = live();
    await type("y");
    expect(live()).not.toBe(first);
    expect(live()).toContain("Errores: 2");
  });

  it("announces errors and completion politely", async () => {
    const { live, type } = setup("ab");
    expect(screen.getByRole("status").getAttribute("aria-live")).toBe("polite");
    await type("x");
    expect(live()).toBe(
      "Error en el carácter 1 de 2: se esperaba «a». Errores: 1.",
    );
    await type("ab");
    expect(live()).toBe("Ejercicio completado.");
  });
});
