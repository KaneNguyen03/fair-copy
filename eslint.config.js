import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";
import noComments from "./eslint-rules/no-comments.ts";

export const ignores = globalIgnores(["site/dist/", ".venv/"]);

export const sourceFiles = ["**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}"];

export const localPlugin = {
  plugins: { local: { rules: { "no-comments": noComments } } },
};

const coreFiles = ["core/**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}"];

const coreImports = [
  {
    group: ["@fair-copy/*", "!@fair-copy/core"],
    message: "core imports no other workspace.",
  },
  {
    group: ["react", "react/*", "react-dom", "react-dom/*"],
    message: "core runs without React.",
  },
  {
    group: ["vite", "vite/*", "@vitejs/*"],
    message: "core runs without Vite.",
  },
  {
    regex: "^(?:\\.\\./){2,}",
    message: "core reaches no file outside core/.",
  },
];

const coreSyntax = [
  "error",
  {
    selector: "ImportExpression",
    message: "core loads no module at run time: no import().",
  },
  {
    selector: "TSImportType",
    message: "core names no type through import().",
  },
];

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
  {
    files: coreFiles,
    rules: {
      "no-restricted-imports": ["error", { patterns: coreImports }],
      "no-restricted-syntax": coreSyntax,
    },
  },
  {
    files: coreFiles,
    ignores: ["core/**/*.test.*"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            ...coreImports,
            {
              group: ["vitest", "vitest/*"],
              message: "core uses Vitest in its test files only.",
            },
          ],
        },
      ],
    },
  },
);
