import { config } from "@remotion/eslint-config-flat";

export default [
  ...config,
  {
    files: ["src/lab/**/{remix,music,score,verify}.mjs"],
    languageOptions: { globals: { process: "readonly", console: "readonly" } },
  },
];
