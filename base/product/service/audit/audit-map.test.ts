import { describe, it, expect } from "vitest";
import {
  assertAuditMap,
  collectOpenApiRouteKeys,
} from "@saflib/audit-http/lib/audit-map-assertions";
import { jsonSpec } from "@saflib/base-spec";
import { jsonSpec as opsJsonSpec } from "@saflib/ops-spec";
import { operationJsonSpec as createSupportTicket } from "@saflib/support-spec/operations/createSupportTicket";
import { operationJsonSpec as replySupportTicket } from "@saflib/support-spec/operations/replySupportTicket";
import { operationJsonSpec as updateSupportTicket } from "@saflib/support-spec/operations/updateSupportTicket";
import { operationJsonSpec as replySupportTicketAdmin } from "@saflib/support-spec/operations/replySupportTicketAdmin";
import { operationJsonSpec as updateSupportTicketAdmin } from "@saflib/support-spec/operations/updateSupportTicketAdmin";
import { operationJsonSpec as addSupportNoteAdmin } from "@saflib/support-spec/operations/addSupportNoteAdmin";
import { operationJsonSpec as discardSupportDraftAdmin } from "@saflib/support-spec/operations/discardSupportDraftAdmin";
import { operationJsonSpec as attachSupportFiles } from "@saflib/support-spec/operations/attachSupportFiles";
import { operationJsonSpec as setSupportAttachmentAgentAccessAdmin } from "@saflib/support-spec/operations/setSupportAttachmentAgentAccessAdmin";
import type { OpenApiDocument } from "@saflib/openapi";
import { baseAuditMap } from "./audit-map.ts";

const specRouteKeys = collectOpenApiRouteKeys([
  jsonSpec,
  opsJsonSpec,
  // The audited support routes (support-spec publishes one fragment per operation).
  ...[createSupportTicket, replySupportTicket, updateSupportTicket, replySupportTicketAdmin, updateSupportTicketAdmin, addSupportNoteAdmin, discardSupportDraftAdmin, attachSupportFiles, setSupportAttachmentAgentAccessAdmin].map((op) => op as unknown as OpenApiDocument),
]);

describe("baseAuditMap", () => {
  it("matches OpenAPI routes with valid keys and unique event types", () => {
    expect(() => assertAuditMap(baseAuditMap, specRouteKeys)).not.toThrow();
  });
});
