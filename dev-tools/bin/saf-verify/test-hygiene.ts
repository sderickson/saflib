/**
 * A static check on the lines a branch added to test files: `vi.mock` where
 * test files share a worker (`isolate: false`). A module another file
 * loaded first stays unmocked, so the test passes or fails depending on
 * which files ran before it. A line ending in
 * `// saf-verify-ok: <reason>` is skipped, for the cases where it's intended.
 */

/** One problem on one added line. */
export interface HygieneFinding {
  file: string;
  line: number;
  message: string;
}

/** What the checks need to know about one changed test file. */
export interface HygieneInput {
  file: string;
  /** Lines the branch added, numbered in the current file. */
  added: Array<{ line: number; text: string }>;
  /** Whether the file's tests share workers with other files (`isolate: false`). */
  sharedWorkers: boolean;
}

const OK_MARKER = /\/\/\s*saf-verify-ok\b/;
const VI_MOCK = /\bvi\.(mock|doMock)\(/;

/** Whether a repo-relative path is a test file. */
export function isTestFile(file: string): boolean {
  return /\.(test|spec)\.[cm]?[jt]sx?$/.test(file) && !file.includes("/e2e/");
}

/** The findings for one test file's added lines. */
export function checkTestHygiene(input: HygieneInput): HygieneFinding[] {
  const findings: HygieneFinding[] = [];
  for (const { line, text } of input.added) {
    if (OK_MARKER.test(text)) continue;
    if (input.sharedWorkers && VI_MOCK.test(text)) {
      findings.push({
        file: input.file,
        line,
        message:
          "vi.mock with isolate: false: a module another test file loaded first stays unmocked. Pass the dependency in, or mock the network with MSW.",
      });
    }
  }
  return findings;
}

/** Whether a vitest config's text turns isolation off. */
export function configSharesWorkers(configText: string): boolean {
  return /\bisolate\s*:\s*false\b/.test(configText);
}
