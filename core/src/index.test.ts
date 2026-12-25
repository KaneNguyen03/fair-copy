import { describe, expect, it } from "vitest";
import { status } from "@fair-copy/core";

describe("@fair-copy/core", () => {
  it("resolves by its workspace name and says it is not built yet", () => {
    expect(status).toBe("not built yet");
  });
});
