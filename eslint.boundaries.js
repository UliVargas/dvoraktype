// Dependency rules between layers (see "Arquitectura" in AGENTS.md).
// Checked by src/lib/shared/architecture-rules.test.ts.
//
// ESLint replaces a rule's options when several configs match a file, so each
// kind of file gets its full list of bans here and belongs to one kind only.

const FRAMEWORK = {
  group: [
    "@sveltejs/**",
    "svelte",
    "svelte/**",
    "$app/**",
    "$env/**",
    "express",
  ],
  message:
    "Business code and adapters don't depend on the framework: take what you need as a parameter or port.",
};
const STORAGE = {
  group: ["drizzle-orm", "drizzle-orm/**", "postgres", "**/db", "**/db/**"],
  // Types too: a port or an entity must not expose the ORM
  message: "Only repositories use the ORM, the driver or the connection.",
};
// Everything in shared/server/database except the transaction port, which
// exposes nothing of the ORM and lets a service decide what is atomic
const CONNECTION = {
  regex: "(^|/)database(/(?!transaction\\.ports$)|$)",
  message:
    "Only repositories use the connection. Services take a TransactionRunner (transaction.ports).",
};
const COMPOSITION = {
  group: ["**/composition", "**/composition.*"],
  message:
    "Nobody builds or looks up its own dependencies: take them as parameters.",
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
  regex: "(^(\\.\\./){2,}(?!shared/)|modules/)[^/.]+/server(/|$)",
  allowTypeImports: true,
  message:
    "Use another module through its injected port or its pure functions, and your own through relative paths.",
};
const SERVER = {
  group: ["**/server", "**/server/**"],
  allowTypeImports: true,
  message:
    "Server code can't reach the browser or a module's pure rules: import its types only.",
};
const CLIENT = {
  group: ["**/client", "**/client/**"],
  allowTypeImports: true,
  message:
    "Components are presentational: the container passes data and callbacks.",
};
const MODULES = {
  group: ["**/modules/**"],
  message: "shared/ is technical only and never imports a business module.",
};

const TESTS = ["**/*.test.ts"];
const MODULE = "src/lib/modules/*";
const SERVER_FILES = `${MODULE}/server/**/*.ts`;
const CONTROLLER_FILES = `${MODULE}/server/**/*.controller.ts`;
// Filters turn a query into an ORM filter for their repository
const REPOSITORY_FILES = `${MODULE}/server/**/*.{repository,filters}.ts`;
const CLIENT_FILES = `${MODULE}/client/**/*.ts`;
const COMPONENT_FILES = `${MODULE}/components/**/*.{ts,svelte}`;
const DATABASE_FILES = "src/lib/shared/server/database/**/*.ts";

const forbid = (files, patterns, ignores = []) => ({
  files,
  ignores: [...TESTS, ...ignores],
  rules: {
    "@typescript-eslint/no-restricted-imports": ["error", { patterns }],
  },
});

// The rule above only sees static imports, so an import() could cross any
// boundary. Third-party packages loaded on demand are listed here.
const LAZY_PACKAGES = ["canvas-confetti"];

export default [
  {
    files: ["src/**/*.{ts,svelte}"],
    ignores: TESTS,
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: `ImportExpression${LAZY_PACKAGES.map((name) => `:not([source.value="${name}"])`).join("")}`,
          message:
            "Import statically, so the boundary rules can check it; or add the package to LAZY_PACKAGES.",
        },
      ],
    },
  },
  // Pure rules and schemas: whatever isn't in the other folders
  forbid(
    [`${MODULE}/**/*.{ts,svelte}`],
    [FRAMEWORK, STORAGE, CONNECTION, SERVER, CLIENT],
    [SERVER_FILES, CLIENT_FILES, COMPONENT_FILES],
  ),
  forbid(
    [SERVER_FILES],
    [
      FRAMEWORK,
      STORAGE,
      CONNECTION,
      COMPOSITION,
      REPOSITORY,
      OTHER_MODULE_SERVER,
    ],
    [REPOSITORY_FILES, CONTROLLER_FILES],
  ),
  // The controller is the framework's adapter
  forbid(
    [CONTROLLER_FILES],
    [STORAGE, CONNECTION, COMPOSITION, REPOSITORY, OTHER_MODULE_SERVER],
  ),
  forbid(
    [REPOSITORY_FILES],
    [FRAMEWORK, COMPOSITION, SERVICE, OTHER_MODULE_SERVER],
  ),
  forbid([CLIENT_FILES], [STORAGE, CONNECTION, SERVER]),
  forbid([COMPONENT_FILES], [STORAGE, CONNECTION, SERVER, CLIENT]),
  forbid(
    ["src/lib/shared/**/*.{ts,svelte}"],
    [MODULES, COMPOSITION, STORAGE, CONNECTION],
    [DATABASE_FILES],
  ),
  forbid([DATABASE_FILES], [MODULES, COMPOSITION]),
  // Only the composition sees the adapters it wires
  forbid(
    ["src/lib/server/**/*.ts"],
    [STORAGE, CONNECTION, REPOSITORY],
    ["src/lib/server/composition.ts"],
  ),
  forbid(["src/routes/**/*.{ts,svelte}"], [STORAGE, CONNECTION, REPOSITORY]),
];
