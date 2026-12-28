import { expect, test, type Locator } from "@playwright/test";
import {
  failExercise,
  openLesson,
  openReady,
  passExercise,
  targetText,
  typeText,
} from "./support/typing";

const INTRO = "Introducción al Dvorak";
const PHONE = { width: 390, height: 844 };

// WCAG contrast of an element's text against the first opaque background behind it.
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

    const card = page.getByRole("link", { name: INTRO });
    await expect(card).toContainText("En progreso");
    for (const text of [
      card.getByRole("heading", { name: INTRO }),
      card.getByText("Las vocales van en la mano izquierda"),
      card.getByText("En progreso"),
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

    const card = page.getByRole("link", { name: INTRO });
    for (const text of [
      card.getByRole("heading", { name: INTRO }),
      card.getByText("Las vocales van en la mano izquierda"),
      card.getByText("Completado"),
    ]) {
      expect(await contrast(text)).toBeGreaterThanOrEqual(4.5);
    }
  });
}

for (const [name, path] of [
  ["the home page", "/"],
  ["a lesson", "/leccion/leccion-00/"],
  ["free practice", "/practica/"],
]) {
  for (const width of [320, PHONE.width, 768]) {
    test(`the keyboard fits ${width} px in ${name}`, async ({ page }) => {
      await page.setViewportSize({ width, height: PHONE.height });
      await page.goto(path);
      const keys = await page.locator("[data-code]").evaluateAll((elements) =>
        elements
          .map((element) => element.getBoundingClientRect())
          .filter((box) => box.width > 0)
          .map(({ left, right, width }) => ({ left, right, width })),
      );
      expect(keys.length).toBeGreaterThan(45);
      expect(Math.min(...keys.map((key) => key.left))).toBeGreaterThanOrEqual(
        0,
      );
      expect(Math.max(...keys.map((key) => key.right))).toBeLessThanOrEqual(
        width,
      );
      expect(Math.min(...keys.map((key) => key.width))).toBeGreaterThan(15);
      // Nothing scrolls sideways
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(0);
    });
  }
}

test("a lesson shows its text and the whole keyboard on a laptop", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/leccion/leccion-00/");
  const space = (await page.locator('[data-code="Space"]').boundingBox())!;
  expect(space.y + space.height).toBeLessThanOrEqual(800);
  await expect(page.getByText("Teoría: Tus dedos descansan")).toBeVisible();
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`pending text, the next key and locked lessons are readable in the ${colorScheme} theme`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("/leccion/leccion-00/");
    for (const text of [
      page.locator('[data-char-state="pending"]').nth(3),
      page.locator("[data-target]").first(),
      page.locator('[data-code="Tab"]'),
    ]) {
      expect(await contrast(text)).toBeGreaterThanOrEqual(4.5);
    }

    await page.goto("/");
    const locked = page.getByRole("link", { name: "Fila guía — Centro" });
    for (const text of [
      locked.getByRole("heading"),
      locked.getByText("Primeros pasos"),
    ]) {
      expect(await contrast(text)).toBeGreaterThanOrEqual(4.5);
    }
  });
}

test("free practice shows 0% accuracy when every keystroke was wrong", async ({
  page,
}) => {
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

test("a mistyped space shows a red box as tall as the text", async ({
  page,
}) => {
  await page.goto("/leccion/leccion-00/");
  const text = await targetText(page);
  await typeText(page, `${text.slice(0, text.indexOf(" "))}x`);
  const box = await page.locator('[data-char-state="error"]').boundingBox();
  expect(box!.height).toBeGreaterThan(20);
});

test("the menu keeps the page margins on a 320 px phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: PHONE.height });
  await page.goto("/practica/");
  const menu = page.getByRole("navigation", { name: "Principal" });
  // Fonts are a few pixels wider on Linux and Android than on macOS
  expect(
    await menu.evaluate((nav) => nav.scrollWidth - nav.clientWidth),
  ).toBeLessThanOrEqual(0);
});

test("the navigation stays in view while the page scrolls", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => scrollTo(0, 900));
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(500);
  const header = page.getByRole("banner");
  expect((await header.boundingBox())!.y).toBe(0);
  await header.getByRole("link", { name: "Práctica libre" }).click();
  await expect(page).toHaveURL(/\/practica\/$/);
});

test("the results dialog covers the fixed navigation", async ({ page }) => {
  await openLesson(page, INTRO);
  await passExercise(page);
  const isCovered = await page.evaluate(() => {
    const top = document.elementFromPoint(innerWidth / 2, 10);
    return !top?.closest("header");
  });
  expect(isCovered).toBe(true);
});

// Being fixed, a third row would take a fifth of a phone's screen
for (const width of [320, 360, 389, 390]) {
  test(`the navigation takes two rows at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/");
    const { height } = (await page.getByRole("banner").boundingBox())!;
    expect(height).toBeLessThan(110);
  });
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`links and goals are readable in the ${colorScheme} theme`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("/leccion/leccion-05/");
    for (const text of [
      page.getByRole("link", { name: /^Ir a «/ }),
      page.getByText("80%", { exact: true }),
      page.getByRole("banner").getByText("Type", { exact: true }),
      page.getByRole("link", { name: "Aprendizaje" }),
    ]) {
      expect(await contrast(text)).toBeGreaterThanOrEqual(4.5);
    }
  });

  test(`the results dim the page in the ${colorScheme} theme`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await openLesson(page, INTRO);
    await failExercise(page);
    const scrim = page.getByRole("dialog").locator("..");
    // Any light channel would brighten a dark page instead
    expect(
      await scrim.evaluate((element) => {
        const context = document.createElement("canvas").getContext("2d")!;
        context.fillStyle = getComputedStyle(element).backgroundColor;
        context.fillRect(0, 0, 1, 1);
        return Math.max(...context.getImageData(0, 0, 1, 1).data.slice(0, 3));
      }),
    ).toBeLessThan(60);
  });
}

test("small controls look and respond alike", async ({ page }) => {
  await openReady(page, "/practica/");
  const styles = await Promise.all(
    ["Dvorak Español", "Cambiar tema", "Ocultar teclado"].map((name) =>
      page.getByRole("button", { name }).evaluate((element) => {
        const { borderWidth, borderRadius, boxShadow, transition } =
          getComputedStyle(element);
        return { borderWidth, borderRadius, boxShadow, transition };
      }),
    ),
  );
  expect(styles[1]).toEqual(styles[0]);
  expect(styles[2]).toEqual(styles[0]);
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`typed text is readable in the ${colorScheme} theme`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await openReady(page, "/leccion/leccion-00/");
    await typeText(page, (await targetText(page))[0] + "9");
    // Halfway through its fade, a colour can pass by chance
    await page.evaluate(() =>
      document.getAnimations().forEach((animation) => {
        if (animation instanceof CSSTransition) animation.finish();
      }),
    );
    for (const state of ["correct", "error"]) {
      const char = page.locator(`[data-char-state="${state}"]`);
      expect(await contrast(char)).toBeGreaterThanOrEqual(4.5);
    }
  });
}

test("Escape lets keyboard users leave the typing area", async ({ page }) => {
  await openReady(page, "/practica/");
  const input = page.getByRole("textbox", { name: "Área de escritura" });
  const hint = page.getByText("Pulsa Esc para salir", { exact: false });
  await expect(input).toBeFocused();
  await expect(input).toHaveAccessibleDescription(/Pulsa Esc para salir/);

  // A stray Tab doesn't interrupt the typing, but says how to leave
  await page.keyboard.press("Tab");
  await expect(input).toBeFocused();
  await expect(hint).toBeInViewport();

  await page.keyboard.press("Escape");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Ocultar teclado" }),
  ).toBeFocused();
});

test("nothing keeps moving when the system asks for less motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openReady(page, "/practica/");
  expect(
    await page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().iterations === Infinity)
        .map((a) => (a as CSSAnimation).animationName),
    ),
  ).toEqual([]);
});

test("the header is easy to tap on a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto("/");
  const heights = await page
    .getByRole("banner")
    .locator("nav a, button")
    .evaluateAll((all) => all.map((e) => e.getBoundingClientRect().height));
  expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
});
