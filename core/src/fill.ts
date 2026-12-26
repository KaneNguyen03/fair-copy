import type {
  Document,
  Fields,
  LineItem,
  Location,
} from "./document.generated.ts";
import type { Context } from "./normalise.ts";
import { contextOf, type Flag, readField, validate } from "./rules.ts";
import { schemaErrors } from "./schema-check.ts";

type Missing =
  | { status: "absent" }
  | { status: "not-looked-for" }
  | { status: "unreadable"; at: Location[] };

export type DraftField =
  { status: "read"; text: string; at: Location[] } | Missing;

type RowName = Exclude<keyof LineItem, "at">;

export type DraftRow = Record<RowName, DraftField> & { at: Location[] };

export type Draft = Omit<Document, "fields" | "lineItems"> & {
  fields: Record<keyof Fields, DraftField>;
  lineItems: { status: "read"; rows: DraftRow[]; at: Location[] } | Missing;
};

export type Filled = { document: Document; errors: string[]; flags: Flag[] };

const filled = (name: string, field: DraftField, context: Context) =>
  field.status === "read"
    ? readField(name, field.text, context, field.at)
    : field;

const assemble = (draft: Draft, context: Context): Document => {
  const { lineItems } = draft;
  return {
    ...draft,
    fields: Object.fromEntries(
      Object.entries(draft.fields).map(([name, field]) => [
        name,
        filled(name, field, context),
      ]),
    ) as Fields,
    lineItems:
      lineItems.status === "read"
        ? {
            ...lineItems,
            rows: lineItems.rows.map(
              ({ at, ...cells }) =>
                ({
                  ...Object.fromEntries(
                    Object.entries(cells).map(([name, cell]) => [
                      name,
                      filled(name, cell, context),
                    ]),
                  ),
                  at,
                }) as LineItem,
            ),
          }
        : lineItems,
  };
};

export const fillTruth = (draft: Draft): Filled => {
  const { locale, currency, country } = draft;
  const document = assemble(
    draft,
    contextOf(assemble(draft, { locale, currency, country })),
  );
  return {
    document,
    errors: schemaErrors(document),
    flags: validate(document),
  };
};
