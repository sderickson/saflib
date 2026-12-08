/**
 * Request bodies must be closed: an object schema that names its `properties`
 * may not also set `additionalProperties: true`.
 *
 * An open object defeats both safeguards against a misspelled key. The
 * generated type gains `[key: string]: unknown`, so `{ interpreterLanguage }`
 * type-checks where `interpreter_language` was meant, and request validation
 * accepts the key, which the handler then ignores: the request "succeeds" and
 * changes nothing.
 *
 * Free-form maps (`additionalProperties: true` or a schema, with no
 * `properties`) are fine. Payloads the product does not author (third-party
 * webhooks) opt out with `x-open-request-body: true` on the operation.
 */

/**
 * Operation extension allowing open objects in its request body, for payloads
 * defined by someone else (e.g. a provider's webhook event).
 */
const OPENAPI_EXTENSION_OPEN_REQUEST_BODY =
  "x-open-request-body" as const;

/** One open object found in a request body. */
type OpenRequestBodyViolation = {
  /** The operationId, or `METHOD /path` when it has none. */
  operationId: string;
  /** JSON-pointer-ish location of the open object within the request body. */
  location: string;
};

const HTTP_METHODS = [
  "get",
  "put",
  "post",
  "delete",
  "options",
  "head",
  "patch",
  "trace",
] as const;

type Node = Record<string, unknown>;

function isNode(value: unknown): value is Node {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function resolveLocalRef(doc: Node, ref: string): unknown {
  if (!ref.startsWith("#/")) return undefined;
  let node: unknown = doc;
  for (const raw of ref.slice(2).split("/")) {
    const key = raw.replace(/~1/g, "/").replace(/~0/g, "~");
    if (!isNode(node)) return undefined;
    node = node[key];
  }
  return node;
}

function findOpenObjects(
  doc: Node,
  schema: unknown,
  location: string,
  seen: Set<unknown>,
  out: string[],
): void {
  if (!isNode(schema) || seen.has(schema)) return;
  seen.add(schema);

  if (typeof schema.$ref === "string") {
    const target = resolveLocalRef(doc, schema.$ref);
    findOpenObjects(doc, target, `${location}(${schema.$ref})`, seen, out);
    return;
  }

  if (
    schema.additionalProperties === true &&
    isNode(schema.properties) &&
    Object.keys(schema.properties).length > 0
  ) {
    out.push(location || "/");
  }

  if (isNode(schema.properties)) {
    for (const [key, value] of Object.entries(schema.properties)) {
      findOpenObjects(doc, value, `${location}/${key}`, seen, out);
    }
  }
  if (isNode(schema.additionalProperties)) {
    findOpenObjects(doc, schema.additionalProperties, `${location}/*`, seen, out);
  }
  if (schema.items !== undefined) {
    findOpenObjects(doc, schema.items, `${location}/[]`, seen, out);
  }
  for (const key of ["allOf", "anyOf", "oneOf"] as const) {
    const list = schema[key];
    if (Array.isArray(list)) {
      list.forEach((sub, i) =>
        findOpenObjects(doc, sub, `${location}/${key}[${i}]`, seen, out),
      );
    }
  }
}

/**
 * Find request-body object schemas in a bundled OpenAPI document that name
 * `properties` and also set `additionalProperties: true`. Follows local
 * `$ref`s; skips operations marked {@link OPENAPI_EXTENSION_OPEN_REQUEST_BODY}.
 */
function findOpenRequestBodies(
  apiSpec: unknown,
): OpenRequestBodyViolation[] {
  if (!isNode(apiSpec) || !isNode(apiSpec.paths)) return [];
  const violations: OpenRequestBodyViolation[] = [];

  for (const [pathTemplate, pathItem] of Object.entries(apiSpec.paths)) {
    if (!isNode(pathItem)) continue;
    for (const method of HTTP_METHODS) {
      const operation = pathItem[method];
      if (!isNode(operation)) continue;
      if (operation[OPENAPI_EXTENSION_OPEN_REQUEST_BODY] === true) continue;

      let requestBody = operation.requestBody;
      if (isNode(requestBody) && typeof requestBody.$ref === "string") {
        requestBody = resolveLocalRef(apiSpec, requestBody.$ref);
      }
      if (!isNode(requestBody) || !isNode(requestBody.content)) continue;

      const operationId =
        typeof operation.operationId === "string" && operation.operationId
          ? operation.operationId
          : `${method.toUpperCase()} ${pathTemplate}`;

      for (const media of Object.values(requestBody.content)) {
        if (!isNode(media)) continue;
        const locations: string[] = [];
        findOpenObjects(apiSpec, media.schema, "", new Set(), locations);
        for (const location of locations) {
          violations.push({ operationId, location });
        }
      }
    }
  }

  return violations;
}

/**
 * Throw if any request body has an open object with named properties (see
 * {@link findOpenRequestBodies}). Run by `saf-specs generate` and when the
 * Express OpenAPI validator is created.
 */
export function assertClosedRequestBodies(apiSpec: unknown): void {
  const violations = findOpenRequestBodies(apiSpec);
  if (violations.length === 0) return;
  const details = violations
    .map((v) => `  ${v.operationId}: ${v.location}`)
    .join("\n");
  throw new Error(
    `Request body objects that name their properties must not set \`additionalProperties: true\`: ` +
      `the generated type then accepts any key and validation lets a misspelled one through, ` +
      `so the request succeeds and changes nothing. Remove it or set \`additionalProperties: false\`. ` +
      `For a payload someone else defines (a third-party webhook), set \`${OPENAPI_EXTENSION_OPEN_REQUEST_BODY}: true\` on the operation.\n${details}`,
  );
}
