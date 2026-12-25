import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";
import { ignores, localPlugin, sourceFiles } from "./eslint.config.js";

export default defineConfig(ignores, localPlugin, {
  files: sourceFiles,
  languageOptions: { parser: tseslint.parser },
  linterOptions: { noInlineConfig: true },
  rules: { "local/no-comments": "error" },
});
