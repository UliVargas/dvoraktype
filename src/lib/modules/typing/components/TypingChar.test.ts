// @vitest-environment jsdom
import { render } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import type { CharState } from "../typing-types";
import TypingChar from "./TypingChar.svelte";

function renderChar(char: string, state: CharState, isCurrent = false) {
  const { container } = render(TypingChar, { char, state, isCurrent });
  const span = container.querySelector<HTMLElement>("[data-char-state]")!;
  return { span, cursor: span.querySelector(".animate-cursor-blink") };
}

describe("TypingChar", () => {
  it.each([
    ["pending", ["text-surface-dark/66"]],
    ["correct", ["text-state-success", "font-semibold"]],
    ["error", ["text-white", "bg-state-error"]],
  ] as const)("marks %s characters", (state, classes) => {
    const { span } = renderChar("a", state);
    expect(span.getAttribute("data-char-state")).toBe(state);
    for (const cls of classes) expect(span.className).toContain(cls);
    expect(span.textContent).toBe("a");
  });

  it("underlines errors so they don't rely on color alone", () => {
    const { span } = renderChar("a", "error");
    expect(span.className).toContain("underline");
    expect(span.className).toContain("decoration-wavy");
  });

  it("shows a faint dot for a pending space and the space itself once typed", () => {
    expect(renderChar(" ", "pending").span.textContent).toBe("·");
    expect(renderChar(" ", "correct").span.textContent).toBe(" ");
  });

  it("gives a mistyped space a visible error background", () => {
    const { span } = renderChar(" ", "error");
    expect(span.className).toContain("min-w-[1ch]");
    expect(span.className).toContain("bg-state-error");
    expect(span.className).toContain("text-white");
  });

  it("draws the cursor only on the current character", () => {
    expect(renderChar("a", "pending", true).cursor).toBeTruthy();
    expect(renderChar("a", "pending", false).cursor).toBeFalsy();
  });
});
