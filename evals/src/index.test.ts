import { describe, expect, it } from "vitest";
import { status } from "@fair-copy/evals";

describe("@fair-copy/evals", () => {
  it("resolves by its workspace name and says it is not built yet", () => {
    expect(status).toBe("not built yet");
  });
});
