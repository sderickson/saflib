import { getSafContext } from "@saflib/node";
import type { Response } from "express";
import type { OpsCaller } from "../auth/ops-token-resolver.ts";

/** A query param as a non-empty string, or undefined. */
export function queryString(value: unknown): string | undefined {
  return typeof value === "string" && value !== "" ? value : undefined;
}

/** A query param (already validated as date-time) as a Date. */
export function queryDate(value: unknown): Date | undefined {
  if (value instanceof Date) return value;
  const s = queryString(value);
  return s ? new Date(s) : undefined;
}

/** A query param that may be repeated (`?a=x&a=y`) or comma-separated, as a list. */
export function queryList(value: unknown): string[] | undefined {
  if (value === undefined) return undefined;
  const items = (Array.isArray(value) ? value : [value]).flatMap((v) => String(v).split(","));
  const list = items.map((v) => v.trim()).filter(Boolean);
  return list.length > 0 ? list : undefined;
}

/**
 * Who made a change: `ops_token:<id>` for token callers, `user:<id>` for a
 * site admin's session (admin pages).
 */
export function callerActor(res: Response): string {
  const caller = res.locals.opsToken as OpsCaller | undefined;
  if (caller) return `ops_token:${caller.id}`;
  const userId = getSafContext().auth?.userId;
  return userId ? `user:${userId}` : "unknown";
}
