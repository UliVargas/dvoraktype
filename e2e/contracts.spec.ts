import { expect, test, type APIRequestContext } from "@playwright/test";
import { openLesson, passExercise } from "./support/typing";

// What other systems and existing visitors rely on. It must stay the same
// whatever framework serves the app.

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const DAY = 24 * 60 * 60;

test("a visit gets one anonymous, protected session that later visits keep", async ({
  page,
  context,
}) => {
  await page.goto("/");
  const [first, ...others] = await context.cookies();
  expect(others).toEqual([]);
  expect(first).toMatchObject({
    name: "sessionId",
    path: "/",
    httpOnly: true,
    secure: true,
    sameSite: "Lax",
  });
  expect(first.value).toMatch(UUID);
  expect(first.expires - Date.now() / 1000).toBeGreaterThan(364 * DAY);

  await page.goto("/practica/");
  await page.reload();
  expect((await context.cookies()).map((cookie) => cookie.value)).toEqual([
    first.value,
  ]);
});

test("the session cookie alone brings the progress back", async ({
  page,
  context,
  browser,
}) => {
  await openLesson(page, "Introducción al Dvorak");
  await passExercise(page);
  const cookies = await context.cookies();

  const returning = await browser.newContext();
  await returning.addCookies(cookies);
  const home = await returning.newPage();
  await home.goto("/");
  await expect(home.getByText("Completadas: 1 de 11")).toBeVisible();
  await returning.close();
});

for (const [path, title] of [
  ["/", "DvorakType | Aprende mecanografía Dvorak en español"],
  ["/practica/", "Práctica libre de Dvorak | DvorakType"],
  ["/sugerencias/", "Sugerencias | DvorakType"],
  ["/leccion/leccion-00/", "Lección 00: Introducción al Dvorak | DvorakType"],
  // Locked for a new visitor, but it can still be indexed and shared
  ["/leccion/leccion-05/", "Lección 05: Fila superior — Derecha | DvorakType"],
]) {
  test(`${path} describes itself to search engines`, async ({
    page,
    baseURL,
  }) => {
    const response = await page.goto(path);
    expect(response!.status()).toBe(200);
    await expect(page).toHaveTitle(title);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      baseURL + path,
    );
    await expect(page.locator('meta[name="description"]')).toHaveCount(1);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      title,
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      `${baseURL}/og-image.png`,
    );
  });
}

const get = (request: APIRequestContext, path: string) =>
  request.get(path, { maxRedirects: 0 });

test("URLs without the trailing slash redirect permanently", async ({
  request,
}) => {
  for (const path of ["/practica", "/sugerencias", "/leccion/leccion-00"]) {
    const response = await get(request, path);
    // 308 is a permanent redirect like 301, and it keeps the method
    expect(response.status(), path).toBe(308);
    expect(
      new URL(response.headers().location, `http://localhost${path}`).pathname,
    ).toBe(`${path}/`);
  }
});

test("an unknown lesson goes home and an unknown page is a 404", async ({
  request,
}) => {
  const lesson = await get(request, "/leccion/no-existe/");
  expect(lesson.status()).toBe(302);
  expect(new URL(lesson.headers().location, "http://localhost").pathname).toBe(
    "/",
  );
  expect((await get(request, "/no-existe/")).status()).toBe(404);
});

test("a missing page doesn't create a visitor", async ({ request }) => {
  const response = await get(request, "/wp-login.php");
  expect(response.status()).toBe(404);
  expect(response.headers()["set-cookie"]).toBeUndefined();
});

test("results are only taken as JSON, from a session, and when they are valid", async ({
  request,
  baseURL,
}) => {
  const lesson = {
    lessonId: "leccion-00",
    exerciseId: "leccion-00-ej-01",
    wpm: 30,
    accuracy: 95,
  };
  const practice = { wpm: 30, accuracy: 95, elapsedTime: 8000 };
  const save = async (path: string, data: unknown, type = "application/json") =>
    (
      await request.post(path, {
        data: JSON.stringify(data),
        headers: { "Content-Type": type, Origin: baseURL! },
      })
    ).status();

  expect(await save("/api/lessons/results", lesson)).toBe(401);
  expect(await save("/api/practice/results", practice)).toBe(401);
  await request.get("/");
  for (const [path, result] of [
    ["/api/lessons/results", lesson],
    ["/api/practice/results", practice],
  ] as const) {
    expect(await save(path, { ...result, wpm: 9999 }), path).toBe(400);
    expect(await save(path, result, "text/plain"), path).toBe(400);
  }
  expect(await save("/api/practice/results", practice)).toBe(200);
  // The second lesson is still locked
  expect(
    await save("/api/lessons/results", {
      ...lesson,
      lessonId: "leccion-01",
      exerciseId: "leccion-01-ej-01",
    }),
  ).toBe(403);
});

test("every sitemap URL answers directly", async ({ request }) => {
  const sitemap = await (await get(request, "/sitemap.xml")).text();
  const paths = [...sitemap.matchAll(/<loc>(.+?)<\/loc>/g)].map(
    (match) => new URL(match[1]).pathname,
  );
  expect(paths.length).toBeGreaterThan(10);
  for (const path of [
    ...paths,
    "/robots.txt",
    "/manifest.json",
    "/og-image.png",
    "/favicon.svg",
  ]) {
    expect((await get(request, path)).status(), path).toBe(200);
  }
});

test("the health check reports the database", async ({ request }) => {
  const response = await get(request, "/health");
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ status: "ok" });
});

test("the layout API only takes a known layout, as JSON, from a session", async ({
  request,
  baseURL,
}) => {
  const save = async (data: unknown, contentType = "application/json") =>
    (
      await request.post("/api/layout", {
        data: JSON.stringify(data),
        headers: { "Content-Type": contentType, Origin: baseURL! },
      })
    ).status();

  const refused = await request.post("/api/layout", {
    data: { variant: "us-dvorak-intl" },
    headers: { Origin: baseURL! },
  });
  expect(refused.status()).toBe(401);
  expect(await refused.json()).toMatchObject({
    success: false,
    error: { code: "SESSION_REQUIRED" },
    path: "/api/layout",
  });
  await request.get("/");
  expect(await save({ variant: "us-dvorak-intl" })).toBe(200);
  expect(await save({ variant: "qwerty" })).toBe(400);
  expect(await save({ variant: "us-dvorak-intl" }, "text/plain")).toBe(400);
});

test("forms sent from another site are rejected", async ({ request }) => {
  const response = await request.post("/sugerencias/", {
    form: { type: "bug", message: "Mensaje enviado desde otro sitio." },
    headers: { Origin: "https://otro-sitio.example" },
  });
  expect(response.status()).toBe(403);
});
