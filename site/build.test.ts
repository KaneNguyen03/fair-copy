import { build } from "vite";
import { describe, expect, it } from "vitest";

describe("the site", () => {
  it("builds the queue and the review into one page", async () => {
    const result = await build({
      root: "site",
      configFile: "site/vite.config.ts",
      logLevel: "silent",
      build: { write: false },
    });
    const files = "output" in result ? result.output : [];
    const page = files.find((file) => file.fileName === "index.html");
    const html = page?.type === "asset" ? String(page.source) : "";
    const script = files
      .map((file) => (file.type === "chunk" ? file.code : ""))
      .join("");

    expect(html).toContain("<title>Fair Copy</title>");
    expect(script).toContain("Every question is answered.");
    expect(script).toContain("The paper has no such column");
    const everything = files
      .map((file) => (file.type === "chunk" ? file.code : String(file.source)))
      .join("");
    expect(everything).not.toMatch(/axe-core|axe\.run|Deque/u);
  });
});
