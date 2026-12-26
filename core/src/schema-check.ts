import schema from "./document.schema.json" with { type: "json" };

export type SchemaNode = {
  [keyword: string]: unknown;
  $ref?: string;
  const?: unknown;
  enum?: unknown[];
  oneOf?: SchemaNode[];
  type?: string;
  properties?: Record<string, SchemaNode>;
  required?: string[];
  additionalProperties?: boolean;
  items?: SchemaNode;
  minItems?: number;
  maxItems?: number;
  pattern?: string;
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
};

export const documentSchema: SchemaNode & {
  $defs: Record<string, SchemaNode>;
} = schema;

export const supportedKeywords = new Set([
  "$schema",
  "title",
  "description",
  "$defs",
  "$ref",
  "const",
  "enum",
  "oneOf",
  "type",
  "properties",
  "required",
  "additionalProperties",
  "items",
  "minItems",
  "maxItems",
  "pattern",
  "minLength",
  "maxLength",
  "minimum",
  "maximum",
]);

const typeHolds = (type: string, value: unknown): boolean => {
  switch (type) {
    case "object":
      return (
        typeof value === "object" && value !== null && !Array.isArray(value)
      );
    case "array":
      return Array.isArray(value);
    case "integer":
      return Number.isInteger(value);
    case "number":
      return typeof value === "number" && Number.isFinite(value);
    case "null":
      return value === null;
    default:
      return typeof value === type;
  }
};

const owns = (record: object, key: string): boolean =>
  Object.hasOwn(record, key);

const definition = (ref: string): SchemaNode | undefined => {
  const name = ref.startsWith("#/$defs/") ? ref.slice("#/$defs/".length) : "";
  return owns(documentSchema.$defs, name)
    ? documentSchema.$defs[name]
    : undefined;
};

const refused: SchemaNode = { enum: [] };

const resolve = (node: SchemaNode): SchemaNode =>
  node.$ref ? (definition(node.$ref) ?? refused) : node;

const isPlainNode = (value: unknown): value is SchemaNode =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const formProblemsAt = (node: SchemaNode, path: string): string[] => {
  const keys = Object.keys(node).filter(
    (key) => key !== "title" && key !== "description",
  );
  const problems: string[] = [
    ...keys
      .filter((key) => !supportedKeywords.has(key))
      .map((key) => `${path} uses the keyword ${key}`),
    ...(node.$ref !== undefined && keys.length > 1
      ? [`${path} has siblings beside $ref`]
      : []),
    ...(node.$ref !== undefined && !definition(node.$ref)
      ? [`${path} refers to ${node.$ref}, which is not defined`]
      : []),
    ...(node.oneOf !== undefined && keys.length > 1
      ? [`${path} has siblings beside oneOf`]
      : []),
    ...(node.type !== undefined && typeof node.type !== "string"
      ? [`${path} gives type as a list`]
      : []),
    ...("const" in node && isPlainNode(node.const)
      ? [`${path} has an object or list in const`]
      : []),
    ...("const" in node && Array.isArray(node.const)
      ? [`${path} has an object or list in const`]
      : []),
    ...(node.enum?.some((item) => typeof item === "object" && item !== null)
      ? [`${path} has an object or list in enum`]
      : []),
    ...(node.additionalProperties !== undefined &&
    typeof node.additionalProperties !== "boolean"
      ? [`${path} gives additionalProperties as a schema`]
      : []),
  ];
  const children: [string, unknown][] = [
    ...Object.entries(node.properties ?? {}).map(
      ([key, child]): [string, unknown] => [`${path}.properties.${key}`, child],
    ),
    ...(node.oneOf ?? []).map((child, index): [string, unknown] => [
      `${path}.oneOf[${index}]`,
      child,
    ]),
    ...(node.items ? [[`${path}.items`, node.items] as [string, unknown]] : []),
    ...Object.entries(
      isPlainNode(node.$defs) ? (node.$defs as Record<string, unknown>) : {},
    ).map(([key, child]): [string, unknown] => [`${path}.$defs.${key}`, child]),
  ];
  return [
    ...problems,
    ...children.flatMap(([childPath, child]) =>
      isPlainNode(child)
        ? formProblemsAt(child, childPath)
        : [`${childPath} is not a schema`],
    ),
  ];
};

export const schemaFormProblems = (schema: SchemaNode): string[] =>
  formProblemsAt(schema, "#");

const errorsAt = (
  given: SchemaNode,
  value: unknown,
  path: string,
): string[] => {
  const node = resolve(given);
  if (node.oneOf) {
    const matching = node.oneOf.filter(
      (branch) => errorsAt(branch, value, path).length === 0,
    );
    return matching.length === 1
      ? []
      : [
          `${path} matches ${matching.length} of the ${node.oneOf.length} allowed shapes`,
        ];
  }
  if ("const" in node && value !== node.const) {
    return [`${path} must be ${JSON.stringify(node.const)}`];
  }
  if (node.enum && !node.enum.includes(value as never)) {
    return [`${path} must be one of ${JSON.stringify(node.enum)}`];
  }
  if (node.type && !typeHolds(node.type, value)) {
    return [
      `${path} must be ${node.type === "integer" ? "an" : "a"} ${node.type}`,
    ];
  }
  const errors: string[] = [];
  if (typeof value === "string") {
    if (node.pattern && !new RegExp(node.pattern, "u").test(value)) {
      errors.push(`${path} does not match ${node.pattern}`);
    }
    if (node.minLength !== undefined && [...value].length < node.minLength) {
      errors.push(`${path} is shorter than ${node.minLength}`);
    }
    if (node.maxLength !== undefined && [...value].length > node.maxLength) {
      errors.push(`${path} is longer than ${node.maxLength}`);
    }
  }
  if (typeof value === "number") {
    if (node.minimum !== undefined && value < node.minimum) {
      errors.push(`${path} is below ${node.minimum}`);
    }
    if (node.maximum !== undefined && value > node.maximum) {
      errors.push(`${path} is above ${node.maximum}`);
    }
  }
  if (Array.isArray(value)) {
    if (node.minItems !== undefined && value.length < node.minItems) {
      errors.push(`${path} has fewer than ${node.minItems} items`);
    }
    if (node.maxItems !== undefined && value.length > node.maxItems) {
      errors.push(`${path} has more than ${node.maxItems} items`);
    }
    const items = node.items;
    if (items) {
      for (let index = 0; index < value.length; index += 1) {
        errors.push(...errorsAt(items, value[index], `${path}[${index}]`));
      }
    }
  }
  if (typeHolds("object", value) && node.properties) {
    const record = value as Record<string, unknown>;
    for (const key of node.required ?? []) {
      if (!owns(record, key)) {
        errors.push(`${path}.${key} is required`);
      }
    }
    for (const [key, item] of Object.entries(record)) {
      const property = owns(node.properties, key)
        ? node.properties[key]
        : undefined;
      if (property) {
        errors.push(...errorsAt(property, item, `${path}.${key}`));
      } else if (node.additionalProperties === false) {
        errors.push(`${path}.${key} is not allowed`);
      }
    }
  }
  return errors;
};

export const schemaErrors = (value: unknown): string[] =>
  errorsAt(documentSchema, value, "$");

export const errorsAgainst = (name: string, value: unknown): string[] => {
  const node = definition(`#/$defs/${name}`);
  return node ? errorsAt(node, value, "$") : [`${name} is not defined`];
};
