# Architecture migration and move to SvelteKit

Objective: adopt the `guia-desarrollo` architecture and replace Qwik with SvelteKit without losing anyone's progress.
Branch: one per phase (phase 2: refactor/domain-modules). Delivery: work-unit commits, merged to main on request (no PRs; a push to main deploys). Runners: vitest, Playwright.
Authorized so far: phases 0-3 (live since L22) and phase 4 (L23, L29). Phase 5 is planned, not started.

## Specs

- S1. "La lección en progreso no se lee en modo oscuro": the in-progress lesson card's title and description reach 4.5:1 in light and dark themes.
- S2. "En el teléfono no se alcanzan las teclas izquierdas del teclado de las lecciones": at 390 px every key can be scrolled into view in lessons and in free practice, with a single scroller.
- S3. "Práctica libre muestra 100 % de precisión cuando es 0 %": the live stats show 0% after only wrong keystrokes.
- S4. "Al ventanal de resultados le faltan 32 px abajo, y un icono mide 0 px": the overlay covers the whole viewport and the four stat icons keep their size.
- S5. "`AGENTS.md`, arreglar ESLint, reglas de límites y pruebas E2E de los flujos actuales". ESLint checks `src/server` and any `server/` or `lib/` folder under `src`.
- S6. "Un import prohibido hace fallar el lint": the guide's dependency rule is enforced on `src/lib/modules` and `src/lib/shared`, and a test proves it with sample code.
- S7. E2E tests describe behavior through roles, URLs and cookies, so the same suite can judge the SvelteKit port. They cover the contracts that must not change: the `sessionId` cookie, the URLs with their trailing slash, page metadata, `/health`, `/api/layout` and CSRF.
- S9 (phase 2). "mover las reglas puras, las lecciones, las distribuciones de teclado y el motor de escritura a `src/lib/modules`. No cambia nada visible para tus usuarios, y las pruebas actuales deben seguir pasando igual. En esa fase también cerraría los pendientes de la revisión que le corresponden." Assumption: UI components and the Qwik hook stay where they are until phase 4, and anything that touches the database or cookies until phase 3.
- S10 (phase 3). "separar `progress.service.ts` en servicios, puertos y repositorios por módulo, con transacciones y un catálogo de errores. Empezaría por `feedback`, que es el más simple, y dejaría `lessons` para el final, porque guarda el progreso." "No prevé cambiar las tablas ni la cookie, y pediría una verificación independiente antes de proponerte integrarla." Responses (status and message) stay the same. Saving a result is atomic, and exercises saved at the same time still complete the lesson.
- S8 (phases 4-5, needs a go-ahead). Target: `src/lib/modules/{lessons,practice,typing,keyboard,feedback,visitors}` and `src/lib/shared`. Order: domain, server (feedback first, lessons last), SvelteKit port, cut-over with a rollback image.
- S11 (phase 4). "Sí, apruebo los cambios, empieza la migración a SvelteKit". The whole interface runs on SvelteKit with the current look (L26); `src/components`, `src/hooks` and `src/context` end up empty. The E2E suite judges the port, including the `test.fixme` for a result lost to a network failure. The first keystroke of a cold load is not lost (L4).
- S12. The contracts of S7 stay: cookie, URLs, metadata, sitemap, `/health`, `/api/layout`, rejection of forms from other sites, startup migrations, graceful shutdown and client IP.
- S13. The 12 fixes of L28, in the lesson and in free practice where they apply, checked in the light and dark themes. "Un botón que esconda el teclado de la pantalla": the choice is remembered. "debería de aparecer la tecla mayúscula en la izquierda si es una tecla de la derecha [...] e derecha si la tecla es izquierda".

## Tasks

- [x] T1 (S1-S4, S7) inline: Playwright on the production build; one failing test per bug, then the fixes.
- [x] T2 (S5, S6) inline: ESLint ignores, boundary rules and their test.
- [x] T3 (S7) inline: E2E for current flows and contracts, and the CI step.
- [x] T4 (S5) inline: AGENTS.md, CLAUDE.md, README.
- [x] T5a (S9) 867e7d2 inline: review follow-ups for the boundary rules, AGENTS.md and the "Completado" badge.
- [x] T5b (S9) 5bcb37c inline: `keyboard` and `typing` modules.
- [x] T5c (S9) 1b2703d inline: `lessons` module, with the rules now embedded in pages and in the service.
- [x] T5d (S9) 3e3328b inline: `practice` and `feedback` modules, forwarded headers in `shared/server/http`.
- [x] T6a (S10) 1a4016b inline: shared server code, transaction port, typed errors, boundary rules.
- [x] T6b (S10) 2b23ab5 inline: `feedback` and `visitors`, composition, error catalogue.
- [x] T6c (S10) b7ae219 inline: `keyboard` preference and `practice`.
- [x] T6d (S10) bc20ba0 inline: `lessons`. Risk: item 4 (concurrency). Verified independently.
- [x] T6e (S10) 4255cdb, 76e9532 inline: verifier findings: lint gaps, and the driver patch for lost connections. Risk: item 5 (dependencies).
- [x] T7a (S8) phase 4, visual proposal for the home page and the lesson. Inline. Approved in L29.
- [ ] T7b (S11, S12) inline: SvelteKit 3 scaffold without Express: startup migrations, `/health`, `/api/layout`, shutdown, session, metadata. Risk: items 3 and 5.
- [ ] T7c (S11, S13) inline: shared components, header, footer, theme and home page.
- [ ] T7d (S11, S13) inline: typing engine, keyboard, lesson page and free practice.
- [ ] T7e (S11) inline: feedback page and error page.
- [ ] T7f (S6, S11) inline: lint `.svelte` files with the same boundaries; Docker, CI, README and AGENTS.md.
- [ ] T7g (S11-S13) independent verification, corrections, then ask before merging.
- [ ] T8 (S8) phase 5, cut-over. Not authorized yet.

## Log

- L1 (2026-12-27): "Sí, apruebo SvelteKit, empieza por las fases 0 y 1"
- L2: decision: modules go to `src/lib/` from phase 2 on, SvelteKit's own location, so files move only once.
- L3: T1 RED on the production build: title contrast 1.06 (dark) and "En Progreso" badge 1.92 (light); "Tab" key at x = -55 on a 390 px phone, in lessons and practice; "0%" never shown; backdrop bottom 688 of 720. GREEN: 6 of 6, stable over 3 runs of 24. The badges now use dark text in both states. The stat bar picks 2 or 4 columns from its own width.
- L4: found, not fixed: on a cold load the first keystroke can be lost. `TypingArea` clears its input in a visible task that may run after the user has started typing. It predates this work (1 failure in 72 runs). The SvelteKit port must not repeat it; E2E waits for the network to be idle meanwhile.
- L5: T2 RED: 31 of 31 cases failed because ESLint ignored every `server/` and `lib/` folder; GREEN 31 of 31. A real `drizzle-orm` import in a service made `pnpm lint` exit 1 (file removed). Linting `src/server` for the first time showed one unused parameter, fixed. Known gap: the rule does not see dynamic `import()`.
- L6: T3 found three bugs in the current app. Fixed: (a) the build replaced `public/sitemap.xml` with an empty one; after the fix, the responses of 9 probed URLs match the previous build except the sitemap (109 to 2046 bytes); (b) a feedback message that is too short showed only "E", the first letter of the error. Not fixed: (c) when the network fails, "No pudimos guardar tu resultado" never appears, because Qwik does not settle an action whose request fails. It is a `test.fixme` that the SvelteKit port must turn on.
- L7: T3 GREEN: 29 E2E tests pass and 1 is the known bug, stable over 3 repeats (87 passed, 3 skipped). Vitest 246 passed, 1 skipped, with a real Postgres.
- L8: independent verification of 5eeff1f: S1-S5 and S7 met, S6 partly met, nothing that blocks CI or a deploy. Corrected in one batch, RED first (13 lint cases, 1 E2E): ORM types in services, ports and entities, folder imports, nested rule files and the ORM in `shared/` are now rejected; controllers may use the framework and filters the ORM; the results dialog, 68 px taller since T1, scrolls on a phone held sideways; the cookie test checks `Secure`. Vitest 262 passed, 1 skipped; E2E 30 passed, 1 known bug.
- L9: accepted for now: the port must keep `data-char-state`, which the practice test reads; `pnpm build` also lints `e2e/`, so a lint error in a test stops a deploy; CI does not upload Playwright traces.
- L10: 9506625 rechecked: S6 met, no blocker. Native review (risk, resilience, readability, reliability) approved it and was acknowledged; its findings are advisory. Left for later:
  - Phase 2: reject `./database` imports inside `src/lib/shared/server`; mention filters in AGENTS.md; format `src/server` or its new home, now that Prettier no longer skips it; measure the contrast of the "Completado" badge.
  - Phase 3: let services import the types of the transaction port, which the guide keeps in `shared/server/database`.
  - CI: upload Playwright traces when a run fails; lint `e2e/` outside the production build.
- L11 (2026-12-27): "Sí, haz el merge a main y el push". CI passed, E2E included; production serves 14 sitemap URLs (0 before) and `/health`, `/`, `/practica/`, `/sugerencias/` and `/leccion/leccion-00/` answer 200.
- L12 (2026-12-27): "Sí, empieza la fase 2"
- L13: phase 2 done. Three rules were embedded in pages and in the service (lesson status, lesson goals in three copies, where to resume); RED 6 cases, then GREEN. Vitest 270 passed, 1 skipped; E2E 32 passed, 1 known bug. Compared with main: none of the 263 test names is missing and 8 are new; the three layouts are deep-equal; drizzle-kit finds no schema changes; client JavaScript 184,988 bytes (184,787 before). Assessment: medium, no review due.
- L14: decisions: layout tables (about 550 lines) and the lesson catalog (about 500) stay whole because they are data, not logic. `practice/words.ts` is only used by a test, as before the move. Formatting `src/server` waits for phase 3, which rewrites those files.
- L15 (2026-12-28): "Sí, empieza la fase 3".
- L16: probe on the previous code: 30 of 30 lessons completed when their exercises were saved at once; when the last write failed, the exercise stayed passed with no attempt recorded. A plain transaction would fix the second and break the first (READ COMMITTED: neither save sees the other's exercise), so the lesson row is written first and its lock orders the saves. Both tests were proven by mutation: writing the attempt last fails the first, dropping the transaction fails the second.
- L17: deviations from the guide: no response envelope (`/api/layout` and the actions keep their contract) and no retry in the transaction adapter (READ COMMITTED raises no serialization conflicts). CHECK limits are repeated in the schema because `shared/` can't import a module; a test keeps them equal.
- L18: independent verifier: everything in S10 and the contracts met except one blocker. Closing a connection during the new transaction stopped the server (8 of 8; 22 of 25 under load), because postgres.js sent a rollback through a socket that no longer existed. 3.4.10-3.4.12 don't fix it and 4.x is a major version.
- L19: working around it in the transaction adapter left 9 of 30 saves hanging after a network reset. The cause was two more driver bugs, reproducible on main without transactions: a query sent between a socket's `error` and `close` was never answered, and a cancelled write kept its timer, so the reconnection never sent its first message. The patch fixes the three. Tests RED before it and GREEN after. The verifier's probes on the final build: 0 crashes of 8 and of 25, and 30 of 30 resets answered 503 within 80 ms.
- L20: accepted: during a deploy, if one visitor saves a lesson's last two exercises at the same moment on the old and the new server, completing it can need one more save (0 of 300 unforced). `[ip-diagnostic]` is only logged when the feedback is saved.
- L21: native review. The whole branch exceeds its size limit, so it covered b7ae219..fcf1c45 (lessons, lint and driver patch): risk, resilience and reliability approved it with no blockers, and it was acknowledged. Its one suggestion was applied: the reset test now proves that the pool reconnects. The first three commits were only checked by the independent verifier.
- L22: phase 3 merged and pushed on the user's "Dale" (2edae9b..c188789); CI green, production build p20jq, pages and cookie checked.
- L23: user: "Sí, empieza la fase 4 por la propuesta visual". Branch `feat/sveltekit-ui`. Proposal: https://claude.ai/artifact/PE1FoZFHYtspQdnjsmYzYx (private). It keeps the neobrutalist identity, reserves the hard shadow for what can be pressed, turns the home keyboard into a progress map, and fills the next key with its finger's color.
- L24: user: "No me gusta nda, usa las skills de desarrollo y dame algo mejor." The first proposal is rejected, and with it the plan to keep the neobrutalist look. Three new directions in the same canvas: A "Dos manos" (recommended), B "Letras encendidas", C "Cuaderno". Waiting for the user's choice.
- L25: user: "Pero una de las cosas que me caracteriza es mi diseño neobrutalista moderno. No entiendo porque quieres remplazar por la basura que me propones". L24 read the rejection wrong: the neobrutalist identity stays, and A, B and C are dropped. New proposal in the same canvas: the shared signature (black borders, solid shadows, Work Sans and Space Grotesk, as in Kavio and the portfolio) with the keycap as the subject of this product. Waiting for approval.
- L26: user: "La verdad prefiero el estilo actual. Me parece más limpio y más cercano a mi estilo. Lo que me propones me parece demasiado raro, no está mal pero no siento que sea parte de mi identidad. Aunque reconozco que hay cosas por mejorar en mi diseño actual". Decision: no redesign. The port keeps the current look (colours, fonts, borders, shadows, layout) and only fixes concrete faults, from a list the user approves first.
- L27: user: "También te dejo segerencias que me han dejado usuarios. "Sería bueno manejar también la variable de dvorak para latinoamérica. Si bien es cierto que en términos generales es el mismo teclado, los signos de puntuación si cambian ligeramente (¨,´,¿,¡). Gran proyecto, llevaba buscándolo un buen rato.", "Un botón que esconda el teclado de la pantalla", "En el teclado de la pantalla debería de aparecer la tecla mayúscula en la izquierda si es una tecla de la derecha (FGCHL/DRTNS/XBMWVZ) e derecha si la tecla es izquierda (. , ÑPY/AOEUI/< — QJKX)"". Checked in the code: the Latin American layout already exists (`latam-dvorak-xkb`); hiding the keyboard and marking Shift do not. X appears on both sides in the request; the layout assigns it to the left index finger, so it takes the right Shift.
- L28: before and after screens in the same canvas, built from the production markup and styles. Fixes: (1) keyboard fits the phone, (2) phone header in two rows, (3) start button on the home page, (4) whole keyboard visible in a lesson at 1280x800, with the theory folded and one box fewer, (5) next key filled with its finger colour, (6) darker pending text, (7) smaller labels on Shift, Enter and Backspace, (8) short summary on the first lesson card, (9) readable locked cards, (10) no decorative circle, (11) hide or show the keyboard, (12) mark the Shift of the opposite hand. Waiting for approval before T7.
- L29 (2026-12-28): "Sí, apruebo los cambios, empieza la migración a SvelteKit". Approves the 12 fixes of L28 and starts T7.
- L30: decisions: SvelteKit 3 and Vite 8, as in the user's other projects (SvelteKit 3 needs Vite 8). Express goes away: adapter-node serves the app, migrations run in the `init` hook and `/health` is a route. Work-unit commits on the branch don't run the whole app until T7e, because Qwik and SvelteKit can't share `src/routes`.
