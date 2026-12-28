import { expect, test } from "@playwright/test";
import {
  failExercise,
  openLesson,
  openReady,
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
  await expect(page.getByRole("link", { name: FIRST })).toContainText(
    "Completado",
  );
  await expect(page.getByText("Completadas: 1 de 11")).toBeVisible();
  await expect(page.getByRole("link", { name: SECOND })).toBeEnabled();
});

test("failing an exercise keeps the next lesson locked", async ({ page }) => {
  await openLesson(page, FIRST);
  await failExercise(page);
  await expect(page.getByRole("button", { name: "Completar" })).toHaveCount(0);

  await page.goto("/");
  await expect(page.getByRole("link", { name: SECOND })).toBeDisabled();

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

test("a result lost to a network failure is reported", async ({ page }) => {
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
  await openReady(page, "/practica/");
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
  await expect(errors).toHaveText(/^Errores\s*1$/);
});

test("the first keys typed while the page is still loading count", async ({
  page,
}) => {
  let release = () => {};
  const loaded = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/_app/**/*.js", async (route) => {
    await loaded;
    await route.continue();
  });
  await page.goto("/leccion/leccion-00/", { waitUntil: "commit" });
  const text = await targetText(page);
  await page.getByRole("textbox", { name: "Área de escritura" }).focus();
  await page.keyboard.type(text.slice(0, 3));
  await expect(page.locator('[data-char-state="correct"]')).toHaveCount(0);

  release();
  await expect(page.locator('[data-char-state="correct"]')).toHaveCount(3);
});

test("the home page says where to start and where to continue", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Empezar la lección 0" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: FIRST }),
  ).toBeVisible();
  await passExercise(page);

  await page.goto("/");
  await page.getByRole("link", { name: "Continuar la lección 1" }).click();
  await expect(page).toHaveURL(/\/leccion\/leccion-01\/$/);
});

test("the next lesson waits for a result that is still being saved", async ({
  page,
}) => {
  await openLesson(page, FIRST);
  await page.route("**/api/lessons/results", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    await route.continue();
  });
  await typeText(page, await targetText(page));
  await page.getByRole("button", { name: "Completar" }).click();
  await expect(page).toHaveURL(/\/leccion\/leccion-01\/$/);
  await expect(
    page.getByRole("textbox", { name: "Área de escritura" }),
  ).toBeFocused();
});

test("retrying while the result is being saved cancels the way out", async ({
  page,
}) => {
  await openLesson(page, FIRST);
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/api/lessons/results", async (route) => {
    await released;
    await route.continue();
  });
  await typeText(page, await targetText(page));
  await page.getByRole("button", { name: "Completar" }).click();
  await expect(page.getByRole("button", { name: "Guardando" })).toBeVisible();
  await page.keyboard.press("Escape");

  const saved = page.waitForResponse("**/api/lessons/results");
  release();
  await saved;
  await page.waitForLoadState("networkidle");
  await expect(page).toHaveURL(/\/leccion\/leccion-00\/$/);
});

test("a save that fails on the way to the next lesson is reported first", async ({
  page,
}) => {
  await openLesson(page, FIRST);
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/api/lessons/results", async (route) => {
    await released;
    await route.abort();
  });
  await typeText(page, await targetText(page));
  await page.getByRole("button", { name: "Completar" }).click();
  await expect(page.getByRole("button", { name: "Guardando" })).toBeVisible();
  release();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page).toHaveURL(/\/leccion\/leccion-00\/$/);

  // Once they know, the button lets them go on
  await page.getByRole("button", { name: "Completar" }).click();
  await expect(page).toHaveURL(/\/leccion\/leccion-01\/$/);
});

test("a failed save is reported before the next exercise", async ({ page }) => {
  await openLesson(page, FIRST);
  await passExercise(page);
  await page.getByRole("button", { name: "Completar" }).click();
  await expect(page.getByText(/^Ejercicio 1 de/)).toBeVisible();
  await expect(page).toHaveURL(/\/leccion\/leccion-01\/$/);

  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/api/lessons/results", async (route) => {
    await released;
    await route.abort();
  });
  await typeText(page, await targetText(page));
  await page.getByRole("button", { name: "Siguiente" }).click();
  release();
  await expect(page.getByRole("alert")).toBeVisible();

  await page.getByRole("button", { name: "Siguiente" }).click();
  await expect(page.getByText(/^Ejercicio 2 de/)).toBeVisible();
});
