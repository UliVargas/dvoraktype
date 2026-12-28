import { randomInt } from "node:crypto";
import { expect, test } from "@playwright/test";

// The feedback quota is per client address: every test brings its own
test.use({
  extraHTTPHeaders: async ({}, use) =>
    use({
      "X-Forwarded-For": `10.${randomInt(256)}.${randomInt(256)}.${randomInt(256)}`,
    }),
});

test("the chosen layout changes the lessons and survives a reload", async ({
  page,
}) => {
  await page.goto("/");
  const selector = page.getByRole("button", {
    name: "Dvorak Español",
    exact: true,
  });
  await selector.click();
  await expect(
    page.getByRole("menuitemradio", { name: "Dvorak Español" }),
  ).toBeFocused();

  const saved = page.waitForResponse(
    (r) => r.url().endsWith("/api/layout") && r.ok(),
  );
  await page.keyboard.press("ArrowDown");
  await expect(
    page.getByRole("menuitemradio", { name: "Dvorak US Int." }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await saved;

  const lesson = page.getByRole("button", { name: "Introducción al Dvorak" });
  await expect(lesson).toContainText("(D H T N S)");
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Dvorak US Internacional" }),
  ).toBeVisible();
  await expect(lesson).toContainText("(D H T N S)");
});

test("the chosen theme survives a reload", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const background = () =>
    page
      .locator("html")
      .evaluate((html) => getComputedStyle(html).backgroundColor);
  const light = await background();

  await page.getByRole("button", { name: "Alternar Tema" }).click();
  await expect.poll(background).not.toBe(light);
  const dark = await background();

  await page.reload();
  expect(await background()).toBe(dark);
});

test("feedback is accepted", async ({ page }) => {
  await page.goto("/sugerencias/");
  await page.getByLabel("Tipo de Mensaje").selectOption("bug");
  await page.getByLabel("Tu Mensaje").fill("Mensaje de prueba automática.");
  await page.getByRole("button", { name: "Enviar Mensaje" }).click();
  await expect(
    page.getByRole("heading", { name: "¡Mensaje Recibido!" }),
  ).toBeVisible();
});

test("feedback that is too short explains why", async ({ page }) => {
  await page.goto("/sugerencias/");
  await page.getByLabel("Tu Mensaje").fill("Corto");
  await page.getByRole("button", { name: "Enviar Mensaje" }).click();
  await expect(
    page.getByText("El mensaje debe tener al menos 10 caracteres."),
  ).toBeVisible();
});
