import type { AuditMapEntry } from "@saflib/audit-http/lib/audit-map";
import { opsAuditMap } from "@saflib/ops-http";
import { supportAuditMap } from "@saflib/support-http/lib/audit-map";

/**
 * Per-route opt-in for audit logging in the base golden product.
 * Key format: `"${METHOD} ${route_pattern}"` — Express-style `:param` patterns.
 *
 * Add entries when shipping routes via `openapi/route` (see workflow guidance).
 */
export const baseAuditMap: Record<string, AuditMapEntry> = {
  "PUT /user-configs/mine": {
    eventType: "user_config.update",
    resourceType: "user_config",
  },
  "POST /user-configs/unsubscribe-marketing": {
    eventType: "user_config.marketing_unsubscribe",
    resourceType: "user_config",
  },
  // The ops API (tokens, agents' reads, triage, backups): see @saflib/ops-http.
  ...opsAuditMap,
  // Support tickets: users' and staff's changes (see @saflib/support-http).
  ...supportAuditMap,
};
