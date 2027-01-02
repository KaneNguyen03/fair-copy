import { describe, expect, it } from "vitest";
import { open, settle } from "../site/src/desk/clerk.ts";
import { walk, walkPath, walkText } from "./walk.ts";

type Files = { readFileSync: (path: string, encoding: "utf8") => string };
const filesWithoutNodeTypes = "node:fs";
const { readFileSync }: Files = await import(filesWithoutNodeTypes);

describe("the one paper that is followed", () => {
  const made = walk();

  it("stands in the committed file as its two readings give it", () => {
    expect(readFileSync(walkPath, "utf8")).toBe(walkText(made));
  });

  it("is a paper of dev, and of no other split", () => {
    const members = JSON.parse(
      readFileSync("docs/golden/sets.json", "utf8"),
    ) as { id: string; split: string }[];
    expect(
      members
        .filter(({ id }) => id === made.paper.id)
        .map(({ split }) => split),
    ).toEqual(["dev"]);
  });

  it("comes out of the browser's code as out of the command's", () => {
    const opened = open(made.paper);
    if (opened === null) {
      throw new Error("the paper has no reading");
    }
    const settled = settle(opened, {}, made.records);
    const { decided, accepted, asked, flagged } = made.outcome;
    expect(settled.decided).toEqual(decided);
    expect([...opened.accepted].sort()).toEqual([...accepted].sort());
    expect(opened.questions.map(({ path }) => path).sort()).toEqual(
      [...asked].sort(),
    );
    expect(settled.marks.flatMap(({ paths }) => paths).sort()).toEqual(
      [...flagged].sort(),
    );
  });
});
