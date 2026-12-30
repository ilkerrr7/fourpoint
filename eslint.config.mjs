import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Küçültülmüş hazır kütüphaneler (three.js).
    "public/panel/v/**",
    // Marka kimliğinden aynen alınan motor.
    "src/lib/marka/*.js",
  ]),
]);

export default eslintConfig;
