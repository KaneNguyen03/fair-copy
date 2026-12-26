import { describe, expect, it } from "vitest";
import {
  fileSystem,
  generatedTypes,
  typesFromSchema,
  typesPath,
} from "./schema-types.ts";

describe("the TypeScript types of the document schema", () => {
  it("are what the generator writes from the schema today", async () => {
    const { readFile } = await fileSystem();
    expect(await readFile(typesPath, "utf8")).toBe(await generatedTypes());
  });

  it("name every definition and refuse a keyword the generator cannot read", () => {
    expect(
      typesFromSchema({
        title: "Root",
        type: "object",
        required: ["kept"],
        properties: {
          kept: { $ref: "#/$defs/Kind" },
          optional: { type: "integer" },
        },
        $defs: { Kind: { enum: ["a", null] } },
      }),
    ).toBe(
      'export type Root = { kept: Kind; optional?: number; };\nexport type Kind = "a" | null;',
    );
    expect(() => typesFromSchema({ title: "Root", type: "tuple" })).toThrow(
      "The type generator cannot read",
    );
  });
});
