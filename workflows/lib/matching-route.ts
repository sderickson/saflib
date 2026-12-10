import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

/**
 * The spec package beside a handler or SDK package: `<feature>-http` or
 * `<feature>-sdk` → `<feature>-spec`, and `service/http` or `service/sdk` →
 * `service/spec`. Null when there's none.
 */
export function siblingSpecDir(packageDir: string): string | null {
  const base = path.basename(packageDir);
  const parent = path.dirname(packageDir);
  const match = base.match(/^(.*)-(http|sdk)$/);
  const candidate = match ? path.join(parent, `${match[1]}-spec`) : ["http", "sdk"].includes(base) ? path.join(parent, "spec") : null;
  return candidate && existsSync(path.join(candidate, "package.json")) ? candidate : null;
}

/**
 * Handlers (`handlers/<group>/<op>.ts`) and SDK requests
 * (`requests/<group>/<op>.ts`) share their route's name
 * (`routes/<group>/<op>.yaml`), which the layout tests check. Throws, naming
 * the group's routes, when the spec beside the package has that group but not
 * that route. A group with no routes yet, or no spec beside the package,
 * isn't checked.
 */
export function requireMatchingRoute(input: { packageDir: string; groupName: string; targetName: string; kind: "handler" | "SDK request" }): void {
  const spec = siblingSpecDir(input.packageDir);
  if (!spec || !existsSync(path.join(spec, "routes"))) return;
  const groupDir = path.join(spec, "routes", input.groupName);
  const route = path.join(groupDir, `${input.targetName}.yaml`);
  if (!existsSync(groupDir) || existsSync(route)) return;
  const siblings = readdirSync(groupDir).filter((f) => f.endsWith(".yaml")).map((f) => f.slice(0, -5));
  throw new Error(
    `A ${input.kind} takes its route's name, and ${path.relative(process.cwd(), route) || route} doesn't exist. ` +
      `Routes in ${input.groupName}/: ${siblings.join(", ")}. Use one of those names, or add the route first ` +
      `(openapi/route --path ./routes/${input.groupName}/${input.targetName}.yaml).`,
  );
}
