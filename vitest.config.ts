import { svelte } from "@sveltejs/vite-plugin-svelte";
import { svelteTesting } from "@testing-library/svelte/vite";
import { defineConfig } from "vitest/config";

// Standalone config: only the Svelte compiler, without the app's SvelteKit and
// Tailwind plugins. Component tests opt into jsdom with a comment.
export default defineConfig({
  plugins: [svelte(), svelteTesting()],
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    coverage: {
      // Pages, endpoints and the wiring are covered by the E2E tests
      include: ["src/lib/**/*.{ts,svelte}"],
      exclude: ["**/*.test.ts", "src/lib/server/composition.ts"],
      reporter: ["text-summary"],
      thresholds: { statements: 85, branches: 80, functions: 85, lines: 85 },
    },
  },
});
