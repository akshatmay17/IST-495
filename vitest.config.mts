// vitest.config.mts -- configuration for the unit tests (Vitest).
// The alias makes imports like "@/lib/format" work in tests the same way
// they do in the app (see "paths" in tsconfig.json).

import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./", import.meta.url)) } },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
  },
});
