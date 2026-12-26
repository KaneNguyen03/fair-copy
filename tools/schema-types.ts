import { format } from "prettier";

export type SchemaNode = {
  title?: string;
  $ref?: string;
  const?: unknown;
  enum?: unknown[];
  oneOf?: SchemaNode[];
  type?: string;
  properties?: Record<string, SchemaNode>;
  required?: string[];
  items?: SchemaNode;
  $defs?: Record<string, SchemaNode>;
};

type FileSystem = {
  readFile: (path: string, encoding: "utf8") => Promise<string>;
  writeFile: (path: string, data: string) => Promise<void>;
};

export const schemaPath = "core/src/document.schema.json";
export const typesPath = "core/src/document.generated.ts";

const scalar: Record<string, string> = {
  string: "string",
  integer: "number",
  number: "number",
  boolean: "boolean",
  null: "null",
};

const typeOf = (node: SchemaNode): string => {
  if (node.$ref) {
    return node.$ref.replace("#/$defs/", "");
  }
  if (node.const !== undefined) {
    return JSON.stringify(node.const);
  }
  if (node.enum) {
    return node.enum.map((value) => JSON.stringify(value)).join(" | ");
  }
  if (node.oneOf) {
    return node.oneOf.map(typeOf).join(" | ");
  }
  if (node.type === "array" && node.items) {
    return `Array<${typeOf(node.items)}>`;
  }
  if (node.type === "object" && node.properties) {
    const required = new Set(node.required);
    const members = Object.entries(node.properties).map(
      ([key, value]) =>
        `${key}${required.has(key) ? "" : "?"}: ${typeOf(value)};`,
    );
    return `{ ${members.join(" ")} }`;
  }
  const name = node.type ? scalar[node.type] : undefined;
  if (!name) {
    throw new Error(`The type generator cannot read ${JSON.stringify(node)}`);
  }
  return name;
};

export const typesFromSchema = (schema: SchemaNode): string =>
  [
    `export type ${schema.title ?? "Root"} = ${typeOf(schema)};`,
    ...Object.entries(schema.$defs ?? {}).map(
      ([name, node]) => `export type ${name} = ${typeOf(node)};`,
    ),
  ].join("\n");

const fileSystemWithoutNodeTypes = "node:fs/promises";

export const fileSystem = async (): Promise<FileSystem> =>
  import(fileSystemWithoutNodeTypes);

export const generatedTypes = async (): Promise<string> => {
  const { readFile } = await fileSystem();
  const schema: SchemaNode = JSON.parse(await readFile(schemaPath, "utf8"));
  return format(typesFromSchema(schema), { parser: "typescript" });
};
