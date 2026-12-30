import { stripVTControlCharacters } from "node:util";
import { expect, it } from "vitest";
import { showLogLine } from "./log-lines.ts";

it.each([
  "12-30 20:07 ◀━━  200    1ms    16b GET   /api/scan/jobs",
  "12-30 20:07 ◀━━  304   12ms      - GET   /api/errors",
])("hides a load that went fine: %s", (line) => {
  expect(showLogLine(line)).toBeNull();
});

it.each([
  "12-30 20:07 ◀━━  500    1ms    16b GET   /api/scan/jobs",
  "12-30 20:07 ◀━━  404    1ms    36b PUT   /api/nope",
  "12-30 20:07 [error]: SqliteError: no such table",
  "12:07:16 [jobs] shop-1: ERROR Claude's sign-in has expired",
  "TypeError: x is not a function",
])("shows what went wrong in red: %s", (line) => {
  const shown = showLogLine(line);
  expect(stripVTControlCharacters(shown ?? "")).toBe(line);
});

it.each(["12-30 20:07 ◀━━  200    1ms    16b POST  /api/agent-jobs", "12:07:16 [jobs] shop-1: working", "    at run (/a.ts:1:2)"])("leaves the rest as it is: %s", (line) => {
  expect(showLogLine(line)).toBe(line);
});
