import { build } from "vite";
import { describe, expect, it } from "vitest";

describe("site placeholder", () => {
  it("builds the React page that says nothing is built yet", async () => {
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
    expect(script).toContain("Nothing is built or measured yet.");
  });
});
