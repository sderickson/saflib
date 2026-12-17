import { randomUUID } from "node:crypto";
import { getSafContext, getSafReporters } from "@saflib/node";
import { hasAnalyticsConsent } from "./consent.ts";
import { countProductEvent } from "./metrics.ts";
import type { SafContext } from "@saflib/node";
import type { AnalyticsService, CommonEvent, IdentifyProps } from "./types.ts";

/**
 * Shared server-side analytics behavior: merges `getSafContext()`-derived fields into every
 * `capture` payload so all integrations (PostHog, in-memory, etc.) stay consistent.
 */
export abstract class AnalyticsServiceBase implements AnalyticsService {
  abstract identify(props: IdentifyProps): void;

  abstract shutdown(): void | Promise<void>;

  /**
   * Fields merged under capture `context` / PostHog `properties` from the current SafContext.
   * Subclasses do not override this for normal HTTP use; extend only if you add more keys.
   */
  protected getCapturePropertiesFromSafContext(
    ctx: SafContext,
  ): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    const str = (v: unknown): string | undefined =>
      v != null && String(v).trim() !== "" ? String(v).trim() : undefined;
    const put = (key: string, v: unknown) => {
      const s = str(v);
      if (s !== undefined) out[key] = s;
    };
    put("host", ctx.host);
    put("origin", ctx.origin);
    put("user_agent", ctx.userAgent);
    put("accept_language", ctx.acceptLanguage);
    return out;
  }

  capture(event: CommonEvent): void {
    const ctx = getSafContext();
    const userId = ctx.auth?.userId;
    if (userId == null || String(userId).trim() === "") {
      throw new Error(
        "Analytics capture requires SafContext.auth.userId (authenticated request).",
      );
    }
    this.record(ctx, event, String(userId).trim());
  }

  /**
   * An event from someone not signed in (e.g. a browser event on a public
   * page): counted and logged like any other, with a fresh id per event.
   */
  captureAnonymous(event: CommonEvent): void {
    this.record(getSafContext(), event, null);
  }

  private record(ctx: SafContext, event: CommonEvent, userId: string | null): void {
    // Site admins are the people building and testing the product; with
    // little traffic their clicks would drown out real use. Their events get
    // a log line, useful when testing, but no provider event or counter, and
    // no `product_event` field, so they stay out of the product_event view.
    if (ctx.auth?.isAdmin) {
      getSafReporters().log.info(
        `Product event from a site admin (not recorded elsewhere): ${event.event}`,
        { admin_product_event: event.event },
      );
      return;
    }
    // A user who hasn't agreed to analytics still counts toward product
    // events, but anonymously: a fresh id per event (nothing links events to
    // each other or to the user) and no PostHog person profile. Anonymous
    // visitors are treated the same way.
    const consented = userId !== null && hasAnalyticsConsent(userId);
    const distinctId = consented ? userId : randomUUID();
    const fromContext = this.getCapturePropertiesFromSafContext(ctx);
    const fromEnvelope: Record<string, unknown> = {};
    const putEnvelope = (key: string, value: string | undefined) => {
      const trimmed = value?.trim();
      if (trimmed) fromEnvelope[key] = trimmed;
    };
    putEnvelope("org", event.org);
    putEnvelope("client", event.client);
    putEnvelope("view", event.view);
    putEnvelope("component", event.component);
    const fromConsent: Record<string, unknown> = consented
      ? {}
      : { $process_person_profile: false };
    const mergedContext =
      event.context === undefined &&
      Object.keys(fromContext).length === 0 &&
      Object.keys(fromEnvelope).length === 0 &&
      Object.keys(fromConsent).length === 0
        ? undefined
        : { ...fromContext, ...fromEnvelope, ...event.context, ...fromConsent };

    this.emitCapture({
      distinctId,
      event: event.event,
      context: mergedContext,
    });

    countProductEvent(event.event);
    const { log } = getSafReporters();
    // `product_event` puts the line in the logs DB's event column (and the
    // product_event view), where it's kept longer than other lines.
    log.info(`Product event: ${event.event}`, {
      product_event: event.event,
      distinct_id: distinctId,
      ...(mergedContext !== undefined
        ? { context: withoutClientIdentifiers(mergedContext) }
        : {}),
    });
  }

  protected abstract emitCapture(event: {
    distinctId: string;
    event: string;
    context?: Record<string, unknown>;
  }): void;
}

/**
 * Context keys that identify the person's device or network. The analytics
 * provider gets them; the ops log copy of each event doesn't need them.
 */
const CLIENT_IDENTIFIER_KEYS = new Set([
  "user_agent",
  "userAgent",
  "client_ip",
  "clientIp",
  "ip",
  "accept_language",
  "acceptLanguage",
]);

export function withoutClientIdentifiers(
  context: Record<string, unknown>,
): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(context).filter(([key]) => !CLIENT_IDENTIFIER_KEYS.has(key)),
  );
}
