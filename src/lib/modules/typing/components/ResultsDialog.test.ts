// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";
import ResultsDialog from "./ResultsDialog.svelte";

const stats = {
  wpm: 30,
  accuracy: 95,
  correctChars: 19,
  errorChars: 1,
  totalChars: 19,
  totalKeystrokes: 20,
  elapsedTime: 8000,
};

function setup(passed: boolean, saveError?: string) {
  const onRetry = vi.fn();
  const onNext = vi.fn();
  render(ResultsDialog, {
    passed,
    stats,
    nextLabel: "Siguiente",
    saveError,
    onRetry,
    onNext,
  });
  return { onRetry, onNext };
}

const button = (name: string) => screen.queryByRole("button", { name });

describe("ResultsDialog", () => {
  it("is a modal dialog labelled by its title", () => {
    setup(true);
    const dialog = screen.getByRole("dialog", { name: "¡Excelente!" });
    expect(dialog.getAttribute("aria-modal")).toBe("true");
  });

  it("tells the visitor when the result couldn't be saved, and only then", () => {
    setup(true, "No pudimos guardar tu resultado.");
    expect(screen.getByRole("alert").textContent).toContain(
      "No pudimos guardar tu resultado.",
    );
  });

  it("shows no alert when saving worked", () => {
    setup(true);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("only offers 'next' when the exercise was passed, and focuses the primary action", () => {
    setup(false);
    expect(button("Siguiente")).toBeNull();
    expect(document.activeElement).toBe(button("Reintentar"));
  });

  it("keeps Tab inside", async () => {
    setup(true);
    const tab = (shiftKey = false) =>
      fireEvent.keyDown(document.activeElement!, { key: "Tab", shiftKey });
    expect(document.activeElement).toBe(button("Siguiente"));
    await tab();
    expect(document.activeElement).toBe(button("Reintentar"));
    await tab(true);
    expect(document.activeElement).toBe(button("Siguiente"));
  });

  it("retries on Escape", async () => {
    const { onRetry } = setup(false);
    await fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
