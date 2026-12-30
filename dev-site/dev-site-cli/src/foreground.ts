import { spawn } from "node:child_process";
import { createInterface } from "node:readline";

/** A signal this soon after another is the same key press: npx passes on the Ctrl-C that the terminal already sent. */
const SAME_PRESS_MS = 500;

/**
 * Shows what commands print, each line as `show` has it (null leaves it out), until Ctrl-C ("stopped") or until the first of
 * them ends ("ended"). While `busy` says something is going on, it takes a
 * second Ctrl-C. Closing the terminal stops it either way.
 */
export function runInForeground(options: { logs: string[][]; cwd: string; busy: () => Promise<string | null>; env?: NodeJS.ProcessEnv; show?: (line: string) => string | null }): Promise<"stopped" | "ended"> {
  const { show = (line) => line } = options;
  // In groups of their own, so a Ctrl-C that turns out not to stop anything doesn't end them.
  const children = options.logs.map(([command, ...args]) =>
    spawn(command!, args, { cwd: options.cwd, env: options.env, detached: true, stdio: ["ignore", "pipe", "pipe"] }),
  );
  for (const stream of children.flatMap(({ stdout, stderr }) => [stdout, stderr])) {
    createInterface({ input: stream }).on("line", (line) => {
      const shown = show(line);
      if (shown !== null) console.log(shown);
    });
  }
  // The terminal may be gone by the time there's something to say.
  process.stdout.on("error", () => {});
  process.stderr.on("error", () => {});

  return new Promise((resolve, reject) => {
    let finished = false;
    let warned = false;
    let lastPress = 0;
    const finish = (how: "stopped" | "ended") => {
      if (finished) return;
      finished = true;
      for (const child of children) child.kill();
      resolve(how);
    };
    // These stay on afterwards, so that a repeat doesn't cut off the stopping.
    process.on("SIGINT", async () => {
      const now = Date.now();
      if (finished || now - lastPress < SAME_PRESS_MS) return;
      lastPress = now;
      const busy = warned ? null : await options.busy();
      if (!busy) return finish("stopped");
      warned = true;
      console.log(`\n${busy}. Ctrl-C again to stop anyway.`);
    });
    process.on("SIGTERM", () => finish("stopped"));
    process.on("SIGHUP", () => finish("stopped"));
    children[0]!.on("close", () => finish("ended"));
    for (const child of children) child.on("error", reject);
  });
}
