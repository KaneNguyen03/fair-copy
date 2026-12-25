import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";
import noComments from "./eslint-rules/no-comments.ts";

export const ignores = globalIgnores(["site/dist/", ".venv/"]);

export const sourceFiles = ["**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}"];

export const localPlugin = {
  plugins: { local: { rules: { "no-comments": noComments } } },
};

export default defineConfig(
  ignores,
  { files: sourceFiles },
  tseslint.configs.strict,
  localPlugin,
  {
    linterOptions: {
      reportUnusedDisableDirectives: "error",
      reportUnusedInlineConfigs: "error",
    },
  },
);
