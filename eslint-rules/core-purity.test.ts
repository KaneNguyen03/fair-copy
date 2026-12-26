import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const eslint = new ESLint();

const purityErrors = async (code: string, filePath = "core/src/probe.ts") =>
  (await eslint.lintText(code, { filePath }))
    .flatMap((result) => result.messages)
    .filter(
      (message) =>
        message.ruleId === "no-restricted-imports" ||
        message.ruleId === "no-restricted-syntax",
    )
    .map((message) => message.message);

describe("core stays pure", () => {
  it.each([
    [
      "another workspace",
      'import { status } from "@fair-copy/evals";\nexport { status };\n',
    ],
    ["the site workspace", 'export * from "@fair-copy/site";\n'],
    ["React", 'import { useState } from "react";\nexport { useState };\n'],
    [
      "React DOM",
      'import { createRoot } from "react-dom/client";\nexport { createRoot };\n',
    ],
    ["Vite", 'import { build } from "vite";\nexport { build };\n'],
    [
      "Vite's React plugin",
      'import react from "@vitejs/plugin-react";\nexport { react };\n',
    ],
    [
      "a file outside core by a relative path",
      'export * from "../../evals/src/index.ts";\n',
    ],
    [
      "a literal import()",
      'export const load = () => import("./normalise.ts");\n',
    ],
    [
      "a computed import()",
      'const name = "react";\nexport const load = () => import(name);\n',
    ],
    [
      "an import() built from a template",
      "export const load = (name: string) => import(`./${name}.ts`);\n",
    ],
    [
      "a type named through import()",
      'export type Root = import("react").ReactNode;\n',
    ],
    [
      "Vitest outside a test file",
      'import { expect } from "vitest";\nexport { expect };\n',
    ],
  ])("refuses %s", async (_, code) => {
    expect(await purityErrors(code)).not.toEqual([]);
  });

  it.each([
    [
      "its own workspace name",
      'import { rules } from "@fair-copy/core";\nexport { rules };\n',
    ],
    ["a file beside it", 'export * from "./normalise.ts";\n'],
    [
      "its schema as JSON",
      'export { default } from "./document.schema.json" with { type: "json" };\n',
    ],
  ])("keeps %s", async (_, code) => {
    expect(await purityErrors(code)).toEqual([]);
  });

  it("keeps Vitest in a test file", async () => {
    expect(
      await purityErrors(
        'import { expect } from "vitest";\nexpect(1).toBe(1);\n',
        "core/src/probe.test.ts",
      ),
    ).toEqual([]);
  });

  it("leaves other workspaces free to import what they need", async () => {
    expect(
      await purityErrors(
        'import { useState } from "react";\nexport { useState };\n',
        "site/src/probe.ts",
      ),
    ).toEqual([]);
  });
});
