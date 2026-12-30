import { stripVTControlCharacters, styleText } from "node:util";

/** The site's line for a request: `12-30 20:07 ◀━━  200    1ms    16b GET   /api/scan/jobs`. */
const REQUEST = /^\S+ \S+ ◀━━\s+(\d{3})\s.*?\s(GET|HEAD)\s/;

/**
 * How `saf-dev-site run` shows a line of the logs: null for a page or data
 * that loaded fine, since open pages ask every second or so and errors would
 * scroll away; red for what went wrong.
 */
export function showLogLine(line: string): string | null {
  const text = stripVTControlCharacters(line);
  const request = REQUEST.exec(text);
  if (request && Number(request[1]) < 400) return null;
  const wrong = request !== null || / ◀━━\s+[45]\d\d\s/.test(text) || /\berror\b|\w+Error\b|\bfailed\b/i.test(text);
  return wrong ? styleText("red", text) : line;
}
