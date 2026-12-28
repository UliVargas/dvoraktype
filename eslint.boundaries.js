// Dependency rules between layers (see "Arquitectura" in AGENTS.md).
// Checked by src/lib/shared/architecture-rules.test.ts.
//
// ESLint replaces a rule's options when several configs match a file, so each
// kind of file gets its full list of bans here and belongs to one kind only.

const FRAMEWORK = {
  group: [
    "@builder.io/**",
    "@qwik.dev/**",
    "@sveltejs/**",
    "svelte",
    "svelte/**",
    "$app/**",
    "$env/**",
  ],
  message:
    "Business code and adapters don't depend on the framework: take what you need as a parameter or port.",
};
const STORAGE = {
  group: [
    "drizzle-orm",
    "drizzle-orm/**",
    "postgres",
    "**/db",
    "**/db/**",
    "**/shared/server/database",
    "**/shared/server/database/**",
  ],
  allowTypeImports: true,
  message: "Only repositories use the ORM, the driver or the connection.",
};
const REPOSITORY = {
  group: ["**/*.repository", "**/*.repository.*"],
  allowTypeImports: true,
  message: "Depend on the port (*.ports.ts), not on a concrete repository.",
};
const SERVICE = {
  group: [
    "**/*.service",
    "**/*.service.*",
    "**/*.controller",
    "**/*.controller.*",
  ],
  message: "A repository doesn't know the services or controllers that use it.",
};
// "../../other/server/x" from a module's own server folder, or through an alias
const OTHER_MODULE_SERVER = {
  regex: "(^(\\.\\./){2,}(?!shared/)|modules/)[^/.]+/server/",
  allowTypeImports: true,
  message:
    "Use another module through its injected port or its pure functions.",
};
const SERVER = {
  group: ["**/server/**"],
  allowTypeImports: true,
  message:
    "Server code can't reach the browser or a module's pure rules: import its types only.",
};
const CLIENT = {
  group: ["**/client/**"],
  allowTypeImports: true,
  message:
    "Components are presentational: the container passes data and callbacks.",
};
const MODULES = {
  group: ["**/modules/**"],
  message: "shared/ is technical only and never imports a business module.",
};

const TESTS = ["**/*.test.{ts,tsx}"];
const MODULE = "src/lib/modules/*";
const REPOSITORY_FILES = `${MODULE}/server/**/*.repository.ts`;

const forbid = (files, patterns, ignores = []) => ({
  files,
  ignores: [...TESTS, ...ignores],
  rules: {
    "@typescript-eslint/no-restricted-imports": ["error", { patterns }],
  },
});

export default [
  forbid(
    [`${MODULE}/*.ts`, `${MODULE}/schemas/**/*.ts`],
    [FRAMEWORK, STORAGE, SERVER, CLIENT],
  ),
  forbid(
    [`${MODULE}/server/**/*.ts`],
    [FRAMEWORK, STORAGE, REPOSITORY, OTHER_MODULE_SERVER],
    [REPOSITORY_FILES],
  ),
  forbid([REPOSITORY_FILES], [FRAMEWORK, SERVICE, OTHER_MODULE_SERVER]),
  forbid([`${MODULE}/client/**/*.ts`], [STORAGE, SERVER]),
  forbid([`${MODULE}/components/**/*.{ts,tsx}`], [STORAGE, SERVER, CLIENT]),
  forbid(["src/lib/shared/**/*.{ts,tsx}"], [MODULES]),
  forbid(["src/routes/**/*.{ts,tsx}"], [STORAGE, REPOSITORY]),
];
