/**
 * Routes and schemas of an OpenAPI spec package, read straight from
 * `openapi.yaml` (`paths` and `components.schemas` `$ref`s), whatever the
 * route files' layout. Pure: takes package-relative YAML texts.
 */
import { parse as parseYaml, stringify as stringifyYaml } from "yaml";

export interface SpecRoute {
  method: string;
  path: string;
  operation_id: string;
  summary: string | null;
  /** Package-relative YAML file holding the operation. */
  yaml_path: string;
  /** The operation's YAML (just its node when the file holds several). */
  body: string;
}

export interface SpecSchema {
  name: string;
  yaml_path: string;
  description: string | null;
  body: string;
}

const METHODS = ["get", "post", "put", "patch", "delete", "head", "options"];

function isRecord(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

function resolve(from: string, rel: string): string {
  const parts = from.split("/").slice(0, -1);
  for (const p of rel.split("/")) {
    if (p === "." || p === "") continue;
    if (p === "..") parts.pop();
    else parts.push(p);
  }
  return parts.join("/");
}

export function specItems(files: Map<string, string>, openapiPath = "openapi.yaml"): { routes: SpecRoute[]; schemas: SpecSchema[] } {
  const parsed = new Map<string, unknown>();
  const load = (path: string): unknown => {
    if (!parsed.has(path)) {
      const text = files.get(path);
      try {
        parsed.set(path, text == null ? null : parseYaml(text));
      } catch {
        parsed.set(path, null);
      }
    }
    return parsed.get(path);
  };
  const root = load(openapiPath);
  if (!isRecord(root)) return { routes: [], schemas: [] };

  const routes: SpecRoute[] = [];
  for (const [apiPath, item] of Object.entries(isRecord(root.paths) ? root.paths : {})) {
    if (!isRecord(item)) continue;
    for (const method of METHODS) {
      const op = item[method];
      if (!isRecord(op)) continue;
      let node: Record<string, unknown> = op;
      let yaml_path = openapiPath;
      if (typeof op.$ref === "string") {
        const [file, fragment] = op.$ref.split("#");
        if (!file) continue;
        yaml_path = resolve(openapiPath, file);
        const doc = load(yaml_path);
        const key = fragment?.replace(/^\//, "");
        const target = isRecord(doc) ? (key ? doc[key] : doc) : null;
        if (!isRecord(target)) continue;
        node = target;
      }
      routes.push({
        method: method.toUpperCase(),
        path: apiPath,
        operation_id: typeof node.operationId === "string" ? node.operationId : `${method} ${apiPath}`,
        summary: typeof node.summary === "string" ? node.summary : null,
        yaml_path,
        body: stringifyYaml(node),
      });
    }
  }

  const schemas: SpecSchema[] = [];
  const components = isRecord(root.components) && isRecord(root.components.schemas) ? root.components.schemas : {};
  for (const [name, ref] of Object.entries(components)) {
    if (!isRecord(ref) || typeof ref.$ref !== "string" || ref.$ref.startsWith("pkg:")) continue;
    const yaml_path = resolve(openapiPath, ref.$ref.split("#")[0]!);
    const text = files.get(yaml_path);
    if (text == null) continue;
    const doc = load(yaml_path);
    schemas.push({
      name,
      yaml_path,
      description: isRecord(doc) && typeof doc.description === "string" ? doc.description : null,
      body: text,
    });
  }
  return { routes, schemas };
}
