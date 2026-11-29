import { describe, expect, it } from "vitest";
import { specItems } from "./spec-items.ts";

describe("specItems", () => {
  it("reads routes from flat or nested route files and schemas from components", () => {
    const files = new Map([
      [
        "openapi.yaml",
        `paths:
  /ops/backups:
    get:
      $ref: "./routes/backups.yaml#/listOpsBackups"
    post:
      $ref: "./routes/backups.yaml#/runOpsBackups"
components:
  schemas:
    OpsBackup:
      $ref: "./schemas/ops-backup.yaml"
    Error:
      $ref: "pkg:@saflib/openapi/schemas/error.yaml"
`,
      ],
      [
        "routes/backups.yaml",
        `listOpsBackups:
  operationId: listOpsBackups
  summary: Recent backups
runOpsBackups:
  operationId: runOpsBackups
  summary: Back up now
`,
      ],
      ["schemas/ops-backup.yaml", "type: object\ndescription: One backup.\n"],
    ]);
    const { routes, schemas } = specItems(files);
    expect(routes.map((r) => [r.method, r.path, r.operation_id, r.summary])).toEqual([
      ["GET", "/ops/backups", "listOpsBackups", "Recent backups"],
      ["POST", "/ops/backups", "runOpsBackups", "Back up now"],
    ]);
    expect(routes[1]!.body).toBe("operationId: runOpsBackups\nsummary: Back up now\n");
    expect(schemas).toEqual([{ name: "OpsBackup", yaml_path: "schemas/ops-backup.yaml", description: "One backup.", body: "type: object\ndescription: One backup.\n" }]);
  });
});
