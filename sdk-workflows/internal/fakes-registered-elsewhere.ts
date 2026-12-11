import { existsSync, readdirSync } from "node:fs";

/**
 * True when a request group already has fakes but no `index.fakes.ts`: its
 * fakes are registered somewhere else (e.g. aggregated with a same-named
 * group in another SDK), so a new query or mutation shouldn't scaffold an
 * `index.fakes.ts` or `mocks.ts` of its own.
 */
export function fakesRegisteredElsewhere(groupDir: string): boolean {
  if (!existsSync(groupDir)) return false;
  const files = readdirSync(groupDir);
  if (files.includes("index.fakes.ts")) return false;
  return files.some((f) => f.endsWith(".fake.ts"));
}

/** Prompt paragraph telling the agent where to register the new fake. */
export const registerFakeElsewhereNote = `
**Registration**: this group has no \`index.fakes.ts\` of its own; its fakes are registered elsewhere. Find where (search the repo for the handler name an existing \`*.fake.ts\` in this folder exports) and register the new fake beside it, reading and writing mock data wherever those fakes do. Don't add \`index.fakes.ts\` or \`mocks.ts\` here.
`;
