import { kebabCaseToCamelCase, kebabCaseToPascalCase } from "@saflib/utils";
import {
  defineWorkflow,
  step,
  runCopyStep,
  runUpdateStep,
  runCommandStep,
  runTransformFileStep,
  runPromptStep,
  parsePath,
  makeLineReplace,
  type CopyStepInput,
  type UpdateStepInput,
  type CommandStepInput,
  type TransformFileStepInput,
  type PromptStepInput,
  type ParsePathOutput,
} from "@saflib/workflows";
import { templatesProductRoot } from "@saflib/templates";
import path from "node:path";

/** Spec package inside the golden product — route stub + live openapi.yaml. */
const specRoot = path.join(templatesProductRoot, "service", "spec");
const routeStub = path.join(specRoot, "routes", "__group-name__", "__target-name__.yaml");
/** Live openapi.yaml — route-paths area holds the stub; CopyStep upserts it. */
const openapiLive = path.join(specRoot, "openapi.yaml");

interface OpenApiRouteInput {
  path: string;
  urlPath: string;
  method: string;
  upload?: boolean;
  download?: boolean;
  /** What the route should actually do, e.g. "list recipes owned by the current user". Passed to the agent implementing it. */
  prompt?: string;
}

interface OpenApiRouteWorkflowContext extends ParsePathOutput {
  operationId: string;
  upload: boolean;
  download: boolean;
  urlPath: string;
  method: string;
  targetDir: string;
  prompt?: string;
}

/**
 * Ported from `openapi/workflows/add-route.ts` — same templates, same
 * prompts, same step order, running on the new sqlite-backed engine
 * instead of XState.
 */
export const OpenApiRouteWorkflowDefinition = defineWorkflow<
  OpenApiRouteInput,
  OpenApiRouteWorkflowContext
>({
  id: "openapi/route",

  description: "Work on an OpenAPI route",

  inputSchema: {
    type: "object",
    properties: {
      path: {
        type: "string",
        description: "The file path for the route (e.g., './routes/recipes/list.yaml')",
      },
      urlPath: {
        type: "string",
        description: "The URL path for the route (e.g., '/recipes' or '/recipes/{id}')",
      },
      method: {
        type: "string",
        description: "The HTTP method (e.g., 'get', 'post', 'put', 'delete')",
      },
      upload: {
        type: "boolean",
        description: "Include file upload (e.g. multipart) in the route",
      },
      download: {
        type: "boolean",
        description: "Route returns binary (e.g. application/octet-stream or specific type)",
      },
      prompt: {
        type: "string",
        description:
          "What the route should actually do, e.g. 'list recipes owned by the current user'. Passed to the agent implementing it.",
      },
    },
    required: ["path", "urlPath", "method"],
  },

  context: ({ input, cwd }) => {
    const context = {
      ...parsePath(input.path, {
        requiredSuffix: ".yaml",
        cwd,
        requiredPrefix: "./routes/",
      }),
      targetDir: cwd,
      upload: input.upload ?? false,
      download: input.download ?? false,
      urlPath: input.urlPath,
      method: input.method,
      prompt: input.prompt,
    };
    const operationId =
      kebabCaseToCamelCase(context.targetName.split(".")[0]) +
      kebabCaseToPascalCase(context.groupName);

    return {
      ...context,
      operationId,
    };
  },

  steps: [
    step<CopyStepInput, OpenApiRouteWorkflowContext>("copy", runCopyStep, ({ context }) => ({
      templateFiles: {
        route: routeStub,
        openapi: openapiLive,
      },
      name: context.targetName,
      targetDir: path.join(context.targetDir),
      lineReplace: makeLineReplace(context),
      flags: { upload: context.upload, download: context.download },
    })),

    step<UpdateStepInput, OpenApiRouteWorkflowContext>("update", runUpdateStep, ({ context }) => ({
      fileId: "route",
      prompt: `${context.prompt ? `Task: ${context.prompt}\n\n` : ""}Update **${context.targetName}.yaml**.
      - Request parameters and body schemas, and response schemas should $ref existing schemas
      - **Response envelope:** 2xx \`application/json\` bodies must be a flat object keyed by resource name
        (e.g. \`{ recipe: Recipe }\`, \`{ recipes: Recipe[] }\`). Never put a business object, array, or bare
        \`$ref\` at the document root — that blocks adding fields later. See
        \`@saflib/openapi\` docs/02-api-design.md ("Always Return Objects" / "Key by Resource Name").
      - **Access:** declare OpenAPI \`security\` right after \`operationId\`, e.g.
        \`security: [{ session: [email-verified, mfa] }]\` (scopes: \`email-verified\`, \`mfa\`, \`site-admin\`),
        plus any product schemes (e.g. \`org: [paid]\`) in the same requirement. Public routes use
        \`x-public: true\` instead; \`security: []\` is rejected. Every operation must declare one or the other.
      - **Tags:** only enforced behavioral tags from \`@saflib/openapi\` docs/03-tags.md
        (\`csrf-exempt\`, \`background\`). Access is never a tag. No grouping tags — the owning package is the group.
      - Remove any unused sections (parameters, requestBody) if not needed
      - Do not specify a 400 response when the only 400s would come from OpenAPI request validation (e.g. missing required, wrong type). Do specify 400 for dynamic or business-rule failures (e.g. duplicate id, id not URL-safe, cannot remove creator).
      - If this is a list route, do not include a sort parameter unless explicitly requested.
      ${context.download ? "- For download routes the 200 response content is already set to application/octet-stream (or adjust to a specific media type e.g. application/pdf)." : ""}
      `,
    })),

    // CopyStep upserts the path stub from live openapi.yaml; merge duplicate path keys.
    step<TransformFileStepInput, OpenApiRouteWorkflowContext>(
      "transform-file",
      runTransformFileStep,
      ({ context }) => ({
        filePath: path.join(context.targetDir, "openapi.yaml"),
        description: `Merge duplicate path keys for ${context.method.toUpperCase()} ${context.urlPath}`,
        transform: (content: string) => mergeOpenApiRoute(content),
      }),
    ),

    step<CommandStepInput, OpenApiRouteWorkflowContext>("command", runCommandStep, () => ({
      command: "npm",
      args: ["run", "generate"],
    })),

    step<CommandStepInput, OpenApiRouteWorkflowContext>("command", runCommandStep, () => ({
      command: "npm",
      args: ["test", "--", "no-root-response-bodies"],
      errorPrompt: `JSON success responses must be flat objects keyed by resource name — not a bare business object, array, or $ref at the root. Fix the route YAML (see @saflib/openapi docs/02-api-design.md). Do not add new allowlist entries for new routes.`,
    })),

    step<CommandStepInput, OpenApiRouteWorkflowContext>("command", runCommandStep, () => ({
      command: "npm",
      // The package's typecheck (tsc -b) also rebuilds the declarations the http and sdk packages read.
      args: ["run", "typecheck"],
    })),

    step<PromptStepInput, OpenApiRouteWorkflowContext>("prompt", runPromptStep, ({ context }) => ({
      prompt: `Decide whether **${context.method.toUpperCase()} ${context.urlPath}** needs an entry in the product's audit map, using the criteria below, and add one now if it does. If it doesn't, say so and move on — no further action needed.

## Audit map (when this route matters)

Routes are **not** audited by default. If this operation is security- or compliance-relevant, add an entry to the product audit map (e.g. \`saflib/base/product/service/audit/audit-map.ts\` or \`<product>/service/audit/audit-map.ts\`).

**Key format:** \`"${context.method.toUpperCase()} ${context.urlPath.replace(/\{([^}]+)\}/g, ":$1")}"\` — method in caps, Express-style \`:param\` segments (not \`{param}\`).

**Include in the audit map when the route:**
- Creates, updates, or deletes durable user/org data
- Grants or revokes access (roles, site-admin, OAuth tokens, sharing)
- Runs destructive or irreversible actions (delete matter, cancel job, seal audit log)
- Is an admin-only or privileged mutation you would want in a forensic timeline

**Skip audit map entries for:**
- Idempotent reads (GET/list), health checks, static config
- High-volume webhooks or polling endpoints (unless compliance requires every delivery)
- Internal-only helpers with no user-visible effect

**Options on each entry:**
- \`failClosed: true\` — for destructive routes: call \`appendFailClosed*HttpAuditIfRequired\` in the handler **after** the mutation succeeds and **before** sending 2xx; client gets **503** if audit append fails
- \`alsoEmitFor\` — extra \`resource_type\` rows (same \`event_type\`, shared \`request_id\`)
- \`outcomeOverride\` — custom status → outcome mapping (rare)

Run the product audit-map unit test after editing the map. See \`audit-map.test.ts\` beside the map file.`,
    })),

    step<PromptStepInput, OpenApiRouteWorkflowContext>("prompt", runPromptStep, ({ context }) => {
      const op = `${context.groupName}/${context.targetName}`;
      const sdk = context.method.toLowerCase() === "get" ? "sdk/add-query" : "sdk/add-mutation";
      // Only mutations take the file flags (a GET download is usually linked to, not fetched).
      const fileFlags = sdk === "sdk/add-mutation" ? `${context.upload ? " --upload" : ""}${context.download ? " --download" : ""}` : "";
      const flags = `--urlPath='${context.urlPath}' --method=${context.method.toLowerCase()}${fileFlags}`;
      return {
        prompt: `The route is written. Its handler and SDK request take its name (\`${op}\`), which the layout tests check, so when you add them use:

- the handler, from the http package beside this spec: \`npm exec saf-workflow -- kickoff express/add-handler --path=./handlers/${op}.ts${context.upload ? " --upload" : ""}${context.download ? " --download" : ""}\`
- the SDK request, from the sdk package beside it: \`npm exec saf-workflow -- kickoff ${sdk} --path=./requests/${op}.ts ${flags}\`

Nothing to do in this step if they're coming later or the route has no client.`,
      };
    }),
  ],
});

/**
 * Merges duplicate path keys in the route-paths workflow area (same URL,
 * different methods) after CopyStep upserts a new path block from the stub.
 */
export function mergeOpenApiRoute(content: string): string {
  const lines = content.split("\n");
  const areaStart = lines.findIndex((l) =>
    l.includes("BEGIN WORKFLOW AREA route-paths FOR openapi/route"),
  );
  const areaEnd = lines.findIndex((l, i) => i > areaStart && l.includes("END WORKFLOW AREA"));
  if (areaStart === -1 || areaEnd === -1) {
    return content;
  }

  const pathIndent = "  ";
  const methodIndent = "    ";
  const refIndent = "      ";

  interface PathBlock {
    urlPath: string;
    methods: { method: string; ref: string }[];
  }
  const blocks: PathBlock[] = [];
  let current: PathBlock | null = null;

  for (let i = areaStart + 1; i < areaEnd; i++) {
    const line = lines[i];
    const pathMatch = line.match(/^(\s{2})(\/.+):$/);
    if (pathMatch) {
      current = { urlPath: pathMatch[2], methods: [] };
      blocks.push(current);
      continue;
    }
    const methodMatch = line.match(/^\s{4}(\w+):$/);
    if (methodMatch && current) {
      const nextLine = lines[i + 1] || "";
      const refMatch = nextLine.match(/^\s+\$ref:\s*"(.+)"$/);
      if (refMatch) {
        current.methods.push({ method: methodMatch[1], ref: refMatch[1] });
        i++;
      }
      continue;
    }
  }

  const merged = new Map<string, { method: string; ref: string }[]>();
  for (const block of blocks) {
    const existing = merged.get(block.urlPath) || [];
    for (const m of block.methods) {
      if (!existing.some((e) => e.method === m.method)) {
        existing.push(m);
      }
    }
    merged.set(block.urlPath, existing);
  }

  const newAreaLines: string[] = [];
  for (const [urlPath, methods] of merged) {
    newAreaLines.push(`${pathIndent}${urlPath}:`);
    for (const { method, ref } of methods) {
      newAreaLines.push(`${methodIndent}${method}:`);
      newAreaLines.push(`${refIndent}$ref: "${ref}"`);
    }
  }

  return [...lines.slice(0, areaStart + 1), ...newAreaLines, ...lines.slice(areaEnd)].join("\n");
}

export default OpenApiRouteWorkflowDefinition;
