import { describe, expect, it } from "vitest";
import { bendNames, scoreRun, straight } from "@fair-copy/evals";

describe("@fair-copy/evals", () => {
  it("resolves by its workspace name and gives the scorer and its twenty-eight broken twins", () => {
    expect(typeof scoreRun).toBe("function");
    expect(straight.size).toBe(0);
    expect(bendNames).toHaveLength(28);
  });
});
