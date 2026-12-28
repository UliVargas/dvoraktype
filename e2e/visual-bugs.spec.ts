import { expect, test, type Locator } from "@playwright/test";
import { failExercise, openLesson, passExercise, typeText } from "./support/typing";

const INTRO = "Introducción al Dvorak";
const PHONE = { width: 390, height: 844 };

/** WCAG contrast of an element's text against the first opaque background behind it. */
const contrast = (locator: Locator) =>
  locator.evaluate((element) => {
    const context = document
      .createElement("canvas")
      .getContext("2d", { willReadFrequently: true })!;
    const layers: string[] = [];
    for (let e: Element | null = element; e; e = e.parentElement) {
      layers.unshift(getComputedStyle(e).backgroundColor);
    }
    const luminance = (colors: string[]) => {
      for (const color of colors) {
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
      }
      const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((v) => {
        const c = v / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const background = luminance(layers);
    const text = luminance([...layers, getComputedStyle(element).color]);
    return (
      (Math.max(background, text) + 0.05) / (Math.min(background, text) + 0.05)
    );
  });

for (const colorScheme of ["light", "dark"] as const) {
  test(`the lesson in progress is readable in the ${colorScheme} theme`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await openLesson(page, INTRO);
    await failExercise(page);
    await page.goto("/");

    const card = page.getByRole("button", { name: INTRO });
    await expect(card).toContainText("En Progreso");
    for (const text of [
      card.getByRole("heading", { name: INTRO }),
      card.getByText("Este primer ejercicio"),
      card.getByText("En Progreso"),
    ]) {
      expect(await contrast(text)).toBeGreaterThanOrEqual(4.5);
    }
  });

  test(`a completed lesson is readable in the ${colorScheme} theme`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await openLesson(page, INTRO);
    await passExercise(page);
    await page.goto("/");

    const card = page.getByRole("button", { name: INTRO });
    for (const text of [
      card.getByRole("heading", { name: INTRO }),
      card.getByText("Este primer ejercicio"),
      card.getByText("Completado"),
    ]) {
      expect(await contrast(text)).toBeGreaterThanOrEqual(4.5);
    }
  });
}

for (const [name, path] of [
  ["a lesson", "/leccion/leccion-00/"],
  ["free practice", "/practica/"],
]) {
  test(`every key can be reached on a phone in ${name}`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto("/");
    await page.goto(path);

    const key = (label: string) =>
      page.getByText(label, { exact: true }).first();
    for (const label of ["Tab", "Caps", "Backspace"]) {
      await key(label).scrollIntoViewIfNeeded();
      const box = (await key(label).boundingBox())!;
      expect(box.x, label).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, label).toBeLessThanOrEqual(PHONE.width);
    }

    const scrollers = await key("Tab").evaluate((element) => {
      let count = 0;
      for (
        let e = element.parentElement;
        e && e !== document.body;
        e = e.parentElement
      ) {
        if (
          /auto|scroll/.test(getComputedStyle(e).overflowX) &&
          e.scrollWidth > e.clientWidth
        )
          count++;
      }
      return count;
    });
    expect(scrollers).toBe(1);
  });
}

test("free practice shows 0% accuracy when every keystroke was wrong", async ({
  page,
}) => {
  await page.goto("/");
  await page.goto("/practica/");
  await expect(page.getByText("100%", { exact: true })).toBeVisible();
  await typeText(page, "9");
  await expect(page.getByText("0%", { exact: true })).toBeVisible();
});

test("the results cover the whole screen and keep their icons", async ({
  page,
}) => {
  await openLesson(page, INTRO);
  await failExercise(page);

  const dialog = page.getByRole("dialog");
  const backdrop = await dialog.evaluate((element) => {
    const { top, bottom } = element.parentElement!.getBoundingClientRect();
    return { top, bottom, viewport: innerHeight };
  });
  expect(backdrop.top).toBe(0);
  expect(backdrop.bottom).toBe(backdrop.viewport);

  const widths = await dialog
    .locator("svg")
    .evaluateAll((icons) =>
      icons.map((icon) => icon.getBoundingClientRect().width),
    );
  expect(widths.length).toBeGreaterThanOrEqual(5);
  expect(Math.min(...widths)).toBeGreaterThanOrEqual(16);
});

test("the results can be reached on a phone held sideways", async ({
  page,
}) => {
  await openLesson(page, INTRO);
  await failExercise(page);
  await page.setViewportSize({ width: PHONE.height, height: PHONE.width });

  const { height } = page.viewportSize()!;
  for (const element of [
    page.getByRole("button", { name: "Reintentar" }),
    page.getByRole("heading", { name: "Casi lo logras" }),
  ]) {
    await element.scrollIntoViewIfNeeded();
    const box = (await element.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(height);
  }
});
