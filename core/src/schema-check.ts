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

const resolve = (node: SchemaNode): SchemaNode =>
  node.$ref
    ? (documentSchema.$defs[node.$ref.replace("#/$defs/", "")] ?? {})
    : node;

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
      value.forEach((item, index) =>
        errors.push(...errorsAt(items, item, `${path}[${index}]`)),
      );
    }
  }
  if (typeHolds("object", value) && node.properties) {
    const record = value as Record<string, unknown>;
    for (const key of node.required ?? []) {
      if (!(key in record)) {
        errors.push(`${path}.${key} is required`);
      }
    }
    for (const [key, item] of Object.entries(record)) {
      const property = node.properties[key];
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
