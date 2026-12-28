import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

// Runs the boundary rules of eslint.boundaries.js on sample code, so a rule
// that stops applying fails here instead of passing silently.

const RULE = "@typescript-eslint/no-restricted-imports";
const DYNAMIC_RULE = "no-restricted-syntax";
const eslint = new ESLint({
  ruleFilter: ({ ruleId }) => ruleId === RULE || ruleId === DYNAMIC_RULE,
  // The sample files don't exist, so they belong to no TypeScript project
  overrideConfig: {
    languageOptions: { parserOptions: { projectService: false } },
  },
});

async function isAllowed(filePath: string, code: string): Promise<boolean> {
  const text = filePath.endsWith(".svelte")
    ? `<script lang="ts">\n${code}\n</script>`
    : code;
  const [result] = await eslint.lintText(text, { filePath, warnIgnored: true });
  const unexpected = result.messages.filter(
    ({ ruleId }) => ruleId !== RULE && ruleId !== DYNAMIC_RULE,
  );
  // An ignored file or a parse error would otherwise look like allowed code
  if (unexpected.length > 0)
    throw new Error(`${filePath}: ${unexpected[0].message}`);
  return result.messages.length === 0;
}

const MODULE = "src/lib/modules/demo";
const RULES = `${MODULE}/demo-rules.ts`;
const SCHEMA = `${MODULE}/schemas/demo.schema.ts`;
const PORTS = `${MODULE}/server/demo.ports.ts`;
const ENTITY = `${MODULE}/server/demo.entity.ts`;
const SERVICE = `${MODULE}/server/demo.service.ts`;
const CONTROLLER = `${MODULE}/server/demo.controller.ts`;
const REPOSITORY = `${MODULE}/server/demo.repository.ts`;
const CLIENT = `${MODULE}/client/demo.http.ts`;
const COMPONENT = `${MODULE}/components/Demo.svelte`;
const SHARED = "src/lib/shared/server/demo.ts";
const ROUTE = "src/routes/demo/+page.server.ts";
const PAGE = "src/routes/demo/+page.svelte";
const STORE = `${MODULE}/client/demo.svelte.ts`;
const SHARED_COMPONENT = "src/lib/shared/components/ui/Demo.svelte";

const ORM = `import { eq } from "drizzle-orm";`;
const ORM_TYPE = `import type { PgTransaction } from "drizzle-orm/pg-core";`;
const DRIVER = `import postgres from "postgres";`;
const DATABASE = `import { db } from "../../../shared/server/database";`;
const COMPOSITION = `import { services } from "../../../server/composition";`;
const SVELTE = `import { onMount } from "svelte";`;
const SVELTEKIT = `import { error } from "@sveltejs/kit";`;
const OWN_REPOSITORY = `import { makeDemoRepository } from "./demo.repository";`;
const OTHER_SERVICE = `import { makeOtherService } from "../../other/server/other.service";`;
const OTHER_REPOSITORY = `import { makeOtherRepository } from "../../other/server/other.repository";`;

describe("architecture boundaries", () => {
  it.each([
    ["service", "the ORM", SERVICE, ORM],
    ["service", "the driver", SERVICE, DRIVER],
    ["service", "the connection", SERVICE, DATABASE],
    ["service", "Svelte", SERVICE, SVELTE],
    ["service", "SvelteKit", SERVICE, SVELTEKIT],
    ["service", "its concrete repository", SERVICE, OWN_REPOSITORY],
    ["service", "another module's service", SERVICE, OTHER_SERVICE],
    ["service", "another module's repository", SERVICE, OTHER_REPOSITORY],
    ["controller", "its concrete repository", CONTROLLER, OWN_REPOSITORY],
    ["repository", "a framework", REPOSITORY, SVELTEKIT],
    [
      "repository",
      "its service",
      REPOSITORY,
      `import { makeDemoService } from "./demo.service";`,
    ],
    ["repository", "another module's repository", REPOSITORY, OTHER_REPOSITORY],
    ["pure rule", "a framework", RULES, SVELTE],
    ["pure rule", "the ORM", RULES, ORM],
    [
      "pure rule",
      "server code",
      RULES,
      `import { demoError } from "./server/demo.errors";`,
    ],
    [
      "schema",
      "server code",
      SCHEMA,
      `import { demoError } from "../server/demo.errors";`,
    ],
    [
      "browser code",
      "server code",
      CLIENT,
      `import { demoError } from "../server/demo.errors";`,
    ],
    [
      "component",
      "server code",
      COMPONENT,
      `import { makeDemoService } from "../server/demo.service";`,
    ],
    [
      "component",
      "browser adapters",
      COMPONENT,
      `import { saveDemo } from "../client/demo.http";`,
    ],
    [
      "shared",
      "a module",
      SHARED,
      `import { demoRule } from "../../modules/demo/demo-rules";`,
    ],
    [
      "shared",
      "a module's types",
      SHARED,
      `import type { Demo } from "../../modules/demo/demo-rules";`,
    ],
    ["route", "the ORM", ROUTE, ORM],
    [
      "route",
      "a repository",
      ROUTE,
      `import { makeDemoRepository } from "../../lib/modules/demo/server/demo.repository";`,
    ],
    ["service", "ORM types", SERVICE, ORM_TYPE],
    ["port", "ORM types", PORTS, ORM_TYPE],
    ["entity", "ORM types", ENTITY, ORM_TYPE],
    ["service", "Express", SERVICE, `import express from "express";`],
    [
      "service",
      "another module's server folder",
      SERVICE,
      `import { x } from "../../other/server";`,
    ],
    [
      "service",
      "another module through the alias",
      SERVICE,
      `import { x } from "#lib/modules/other/server/other.service.ts";`,
    ],
    [
      "service",
      "the transaction adapter",
      SERVICE,
      `import { executorOf } from "../../../shared/server/database/transaction";`,
    ],
    ["service", "the composition", SERVICE, COMPOSITION],
    [
      "service",
      "the composition with its extension",
      SERVICE,
      `import { services } from "../../../server/composition.js";`,
    ],
    [
      "server file",
      "the connection",
      "src/lib/server/errors.ts",
      `import { db } from "../shared/server/database";`,
    ],
    ["repository", "the composition", REPOSITORY, COMPOSITION],
    [
      "shared",
      "the composition",
      SHARED,
      `import { services } from "../../server/composition";`,
    ],
    [
      "route",
      "the connection",
      ROUTE,
      `import { db } from "../../lib/shared/server/database";`,
    ],
    ["controller", "the ORM", CONTROLLER, ORM],
    ["pure rule", "its server folder", RULES, `import { x } from "./server";`],
    ["nested pure rule", "the ORM", `${MODULE}/rules/unlock.ts`, ORM],
    [
      "component",
      "its server folder",
      COMPONENT,
      `import { x } from "../server";`,
    ],
    [
      "component",
      "its client folder",
      COMPONENT,
      `import { x } from "../client";`,
    ],
    ["shared", "the ORM outside the database folder", SHARED, ORM],
    [
      "shared",
      "the connection next to it",
      SHARED,
      `import { db } from "./database";`,
    ],
    [
      "shared",
      "the connection from a sibling folder",
      "src/lib/shared/server/http/demo.ts",
      `import { db } from "../database";`,
    ],
    [
      "page",
      "a repository",
      PAGE,
      `import { x } from "#lib/modules/demo/server/demo.repository.ts";`,
    ],
    [
      "page",
      "the connection",
      PAGE,
      `import { db } from "#lib/shared/server/database/index.ts";`,
    ],
    [
      "component",
      "another module's server through the alias",
      COMPONENT,
      `import { x } from "#lib/modules/other/server/other.service.ts";`,
    ],
    [
      "browser store",
      "server code",
      STORE,
      `import { x } from "../server/demo.service";`,
    ],
    [
      "shared component",
      "a module",
      SHARED_COMPONENT,
      `import Demo from "../../../modules/demo/components/Demo.svelte";`,
    ],
    [
      "pure rule",
      "the ORM dynamically",
      RULES,
      `export const load = () => import("drizzle-orm");`,
    ],
    [
      "page",
      "server code dynamically",
      PAGE,
      `const load = () => import("#lib/server/composition.ts");`,
    ],
  ])("a %s can't import %s", async (_from, _what, filePath, code) => {
    expect(await isAllowed(filePath, code)).toBe(false);
  });

  it.each([
    [
      "service",
      "its ports",
      SERVICE,
      `import type { DemoRepository } from "./demo.ports";`,
    ],
    [
      "service",
      "the transaction port",
      SERVICE,
      `import type { TransactionRunner } from "../../../shared/server/database/transaction.ports";`,
    ],
    [
      "service",
      "the error catalogue",
      SERVICE,
      `import { appError } from "../../../server/errors";`,
    ],
    [
      "route",
      "the composition",
      ROUTE,
      `import { services } from "../../lib/server/composition";`,
    ],
    [
      "service",
      "another module's port",
      SERVICE,
      `import type { OtherService } from "../../other/server/other.ports";`,
    ],
    [
      "service",
      "another module's pure rules",
      SERVICE,
      `import { otherRule } from "../../other/other-rules";`,
    ],
    [
      "repository",
      "the ORM and the connection",
      REPOSITORY,
      `${ORM}\n${DATABASE}`,
    ],
    [
      "component",
      "the UI framework and pure rules",
      COMPONENT,
      `${SVELTE}\nimport { demoRule } from "../demo-rules";`,
    ],
    [
      "component",
      "entity types",
      COMPONENT,
      `import type { Demo } from "../server/demo.entity";`,
    ],
    [
      "route",
      "a service",
      ROUTE,
      `import { demoService } from "../../lib/di";`,
    ],
    [
      "test",
      "anything",
      `${MODULE}/server/demo.service.test.ts`,
      `${ORM}\n${OWN_REPOSITORY}`,
    ],
    ["controller", "the framework it adapts", CONTROLLER, SVELTEKIT],
    ["filter", "the ORM", `${MODULE}/server/demo.filters.ts`, ORM],
    [
      "service",
      "its own errors",
      SERVICE,
      `import { demoError } from "./demo.errors";`,
    ],
    [
      "shared database",
      "the ORM and the driver",
      "src/lib/shared/server/database/index.ts",
      `${ORM}\n${DRIVER}`,
    ],
    [
      "page",
      "stores and components of its modules",
      PAGE,
      `import { x } from "#lib/modules/demo/client/demo.svelte.ts";\nimport Demo from "#lib/modules/demo/components/Demo.svelte";`,
    ],
    [
      "page",
      "a listed package on demand",
      PAGE,
      `const load = () => import("canvas-confetti");`,
    ],
  ])("a %s can import %s", async (_from, _what, filePath, code) => {
    expect(await isAllowed(filePath, code)).toBe(true);
  });
});
