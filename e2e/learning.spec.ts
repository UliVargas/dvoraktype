import { expect, test } from "@playwright/test";
import {
  failExercise,
  openLesson,
  passExercise,
  targetText,
  typeText,
} from "./support/typing";

const FIRST = "Introducción al Dvorak";
const SECOND = "Fila guía — Centro";

test("passing a lesson saves it and opens the next one", async ({ page }) => {
  await openLesson(page, FIRST);
  await passExercise(page);

  // The primary action has the focus, so Enter is enough to go on
  await expect(page.getByRole("button", { name: "Completar" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/leccion\/leccion-01\/$/);
  await expect(
    page.getByRole("heading", { level: 1, name: SECOND }),
  ).toBeVisible();

  await page.goto("/");
  await expect(page.getByRole("button", { name: FIRST })).toContainText(
    "Completado",
  );
  await expect(page.getByText("Completadas: 1 de 11")).toBeVisible();
  await expect(page.getByRole("button", { name: SECOND })).toBeEnabled();
});

test("failing an exercise keeps the next lesson locked", async ({ page }) => {
  await openLesson(page, FIRST);
  await failExercise(page);
  await expect(page.getByRole("button", { name: "Completar" })).toHaveCount(0);

  await page.goto("/");
  await expect(page.getByRole("button", { name: SECOND })).toBeDisabled();

  await page.goto("/leccion/leccion-01/");
  await expect(page.getByText("Esta lección está bloqueada.")).toBeVisible();
  await expect(
    page.getByRole("textbox", { name: "Área de escritura" }),
  ).toHaveCount(0);
  await page.getByRole("link", { name: `Ir a «${FIRST}»` }).click();
  await expect(page).toHaveURL(/\/leccion\/leccion-00\/$/);
});

test("Escape retries the exercise and returns to the typing area", async ({
  page,
}) => {
  await openLesson(page, FIRST);
  await failExercise(page);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await passExercise(page);
});

test("the results dialog keeps the keyboard focus inside", async ({ page }) => {
  await openLesson(page, FIRST);
  await passExercise(page);
  const next = page.getByRole("button", { name: "Completar" });
  const retry = page.getByRole("button", { name: "Reintentar" });
  await expect(next).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(retry).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(next).toBeFocused();
});

// Known bug: Qwik never settles an action whose request fails, so the message
// doesn't appear. The SvelteKit port must make this test pass.
test.fixme("a result lost to a network failure is reported", async ({
  page,
}) => {
  await openLesson(page, FIRST);
  const text = await targetText(page);
  await page.route("**/*", (route) =>
    route.request().method() === "POST" ? route.abort() : route.fallback(),
  );
  await typeText(page, text);
  await expect(page.getByRole("alert")).toContainText(
    "No pudimos guardar tu resultado.",
  );
});

test("free practice loads another phrase when one is finished", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Práctica Libre" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Práctica Libre" }),
  ).toBeVisible();

  const saved = page.waitForResponse(
    (r) => r.request().method() === "POST" && r.ok(),
  );
  const phrase = await targetText(page);
  await typeText(page, phrase);
  await saved;
  // The next phrase starts untouched, even if chance repeats the same one
  await expect(page.locator('[data-char-state="correct"]')).toHaveCount(0);
  await typeText(page, (await targetText(page))[0]);
  await expect(page.locator('[data-char-state="correct"]')).toHaveCount(1);
});

test("a character composed with a dead key counts as one keystroke", async ({
  page,
}) => {
  await page.goto("/");
  await page.goto("/practica/");
  await page.waitForLoadState("networkidle");
  await expect(
    page.getByRole("textbox", { name: "Área de escritura" }),
  ).toBeFocused();

  const browser = await page.context().newCDPSession(page);
  await browser.send("Input.imeSetComposition", {
    text: "´",
    selectionStart: 1,
    selectionEnd: 1,
  });
  await browser.send("Input.insertText", { text: "é" });

  // No phrase starts with "é", so it is exactly one error
  const errors = page.getByText("Errores", { exact: true }).locator("..");
  await expect(errors).toHaveText("Errores1");
});
