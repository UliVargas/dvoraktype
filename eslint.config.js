import js from "@eslint/js";
import svelte from "eslint-plugin-svelte";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";
import boundaries from "./eslint.boundaries.js";

export default defineConfig(
  globalIgnores([
    // Build output. Anchored to the root: src/lib holds server source code
    "build",
    ".svelte-kit",
    "*.config.{js,ts}",
    "eslint.boundaries.js",
  ]),
  js.configs.recommended,
  tseslint.configs.recommended,
  svelte.configs.recommended,
  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      parserOptions: {
        projectService: true,
        extraFileExtensions: [".svelte"],
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    files: ["**/*.svelte", "**/*.svelte.ts"],
    languageOptions: { parserOptions: { parser: tseslint.parser } },
  },
  {
    rules: {
      // TypeScript already reports undefined names
      "no-undef": "off",
      "@typescript-eslint/no-deprecated": "error",
      // No base path: internal links are plain, as in the served HTML
      "svelte/no-navigation-without-resolve": "off",
    },
  },
  {
    // Playwright reads a fixture's dependencies from its destructured argument
    files: ["e2e/**/*.ts"],
    rules: { "no-empty-pattern": "off" },
  },
  ...boundaries,
);
