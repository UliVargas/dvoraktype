import { randomInt } from "node:crypto";
import { expect, test } from "@playwright/test";
import { openReady, targetText, typeText } from "./support/typing";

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
  await openReady(page, "/");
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

  // The R key moves away from the home row on this layout
  const lesson = page.getByRole("link", { name: "Fila superior — Derecha" });
  await expect(lesson).toContainText("En Dvorak US la R está");
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Dvorak US Internacional" }),
  ).toBeVisible();
  await expect(lesson).toContainText("En Dvorak US la R está");
});

test("the chosen theme survives a reload", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await openReady(page, "/");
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
  const kinds = page.getByRole("group", { name: "Tipo de Mensaje" });
  await expect(
    kinds.getByRole("radio", { name: "Sugerencia o idea" }),
  ).toBeChecked();
  await kinds.getByText("Reporte de error").click();
  await page.getByLabel("Tu Mensaje").fill("Mensaje de prueba automática.");
  const request = page.waitForRequest((sent) => sent.method() === "POST");
  await page.getByRole("button", { name: "Enviar Mensaje" }).click();
  expect((await request).postData()).toContain("bug");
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

for (const path of ["/leccion/leccion-00/", "/practica/"]) {
  test(`the keyboard stays hidden after a reload in ${path}`, async ({
    page,
  }) => {
    await openReady(page, path);
    const keyboard = page.locator("[data-code]").first();
    await expect(keyboard).toBeVisible();
    await page.getByRole("button", { name: "Ocultar teclado" }).click();
    await expect(keyboard).toBeHidden();

    // Hiding it doesn't interrupt the typing
    await typeText(page, (await targetText(page))[0]);
    await expect(page.locator('[data-char-state="correct"]')).toHaveCount(1);

    // Neither the server's HTML nor the loaded page shows it
    await page.goto(path, { waitUntil: "commit" });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(keyboard).toBeHidden();
    await page.waitForLoadState("networkidle");
    await expect(keyboard).toBeHidden();
    await page.getByRole("button", { name: "Mostrar teclado" }).click();
    await expect(keyboard).toBeVisible();
  });
}

test("a missing page keeps the chosen layout", async ({ page }) => {
  await openReady(page, "/");
  const menu = page.locator("button[aria-haspopup=menu]");
  await menu.click();
  const saved = page.waitForResponse("**/api/layout");
  await page.getByRole("menuitemradio", { name: "Dvorak US Int." }).click();
  await saved;

  await openReady(page, "/nope/");
  await expect(page).toHaveTitle("Página no encontrada | DvorakType");
  await page.getByRole("link", { name: "Ir a las lecciones" }).click();
  await expect(
    page.getByRole("heading", { name: "Ruta de Aprendizaje" }),
  ).toBeVisible();
  await expect(menu).toContainText("US Int");
});

test("feedback that could not be sent keeps its text", async ({
  page,
  context,
}) => {
  await openReady(page, "/sugerencias/");
  const message = page.getByLabel("Tu Mensaje");
  await message.fill("Un mensaje que no quiero perder");
  await context.setOffline(true);
  await page.getByRole("button", { name: "Enviar Mensaje" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(message).toHaveValue("Un mensaje que no quiero perder");

  await context.setOffline(false);
  await page.getByRole("button", { name: "Enviar Mensaje" }).click();
  await expect(page.getByText("¡Mensaje Recibido!")).toBeVisible();
});
