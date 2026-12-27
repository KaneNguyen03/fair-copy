import { type Draft, fillTruth } from "../core/src/fill.ts";

type StandardStreams = {
  readFileSync: (descriptor: number, encoding: "utf8") => string;
  writeFileSync: (descriptor: number, data: string) => void;
};

const streamsWithoutNodeTypes = "node:fs";
const { readFileSync, writeFileSync }: StandardStreams = await import(
  streamsWithoutNodeTypes
);

const drafts: Draft[] = JSON.parse(readFileSync(0, "utf8"));
const results = drafts.map((draft) => {
  const { document, errors, flags } = fillTruth(draft);
  return {
    id: draft.id,
    truth: `${JSON.stringify(document, null, 2)}\n`,
    errors,
    flags: flags.map(({ rule, fields, detail }) => ({ rule, fields, detail })),
  };
});
writeFileSync(1, JSON.stringify(results));
