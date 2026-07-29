import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  // tsconfig.json sets "jsx": "preserve" (required for Next.js's own SWC
  // transform). Vite 8's default oxc transform inherits that setting, which
  // leaves JSX untransformed and breaks Vite's import-analysis parser on
  // .tsx test files. Override the JSX runtime here, scoped to the Vitest
  // pipeline only — tsconfig.json and the Next.js build are unaffected.
  oxc: {
    jsx: { runtime: "automatic" },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
  },
});
