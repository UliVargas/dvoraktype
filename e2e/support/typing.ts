import { expect, type Page } from "@playwright/test";

const typingArea = (page: Page) =>
  page.getByRole("textbox", { name: "Área de escritura" });

/** Opens a page and waits for its code, which buttons and menus need to work. */
export async function openReady(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

/** The text to type, as screen readers get it. */
export async function targetText(page: Page): Promise<string> {
  const id = await typingArea(page).getAttribute("aria-describedby");
  const text = await page.locator(`[id="${id}"]`).textContent();
  return text!.trim().replace("Texto a escribir: ", "");
}

// Slow enough to stay under MAX_WPM: the server rejects faster results
const KEY_DELAY_MS = 60;

export async function typeText(page: Page, text: string) {
  await expect(typingArea(page)).toBeFocused();
  await page.keyboard.type(text, { delay: KEY_DELAY_MS });
}

// Leaving the page while the result is being sent would lose it
const resultSaved = (page: Page) =>
  page.waitForResponse(
    (response) => response.request().method() === "POST" && response.ok(),
  );

export async function passExercise(page: Page) {
  const saved = resultSaved(page);
  await typeText(page, await targetText(page));
  await expect(page.getByRole("dialog", { name: "¡Excelente!" })).toBeVisible();
  await saved;
}

/** One wrong keystroke per character: 50% accuracy, below every lesson's goal. */
export async function failExercise(page: Page) {
  const saved = resultSaved(page);
  const text = await targetText(page);
  await typeText(page, [...text].map((char) => `9${char}`).join(""));
  await expect(
    page.getByRole("dialog", { name: "Casi lo logras" }),
  ).toBeVisible();
  await saved;
}

/** Opens a lesson from the home page, which is where visitors get their session. */
export async function openLesson(page: Page, title: string) {
  await page.goto("/");
  await page.getByRole("link", { name: title }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: title }),
  ).toBeVisible();
}
