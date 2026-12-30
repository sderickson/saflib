import { spawn, type ChildProcess } from "node:child_process";
import path from "node:path";
import { afterEach, expect, it, vi } from "vitest";

const module = path.join(import.meta.dirname, "foreground.ts");
let child: ChildProcess;
let out = "";
afterEach(() => void child.kill("SIGKILL"));

/** Runs it in a process of its own, since it's about signals, until its log command has printed. */
async function start(busy: string | null, command = "echo hello; exec sleep 20") {
  out = "";
  const script = `import { runInForeground } from ${JSON.stringify(module)};
    const how = await runInForeground({ logs: [["sh", "-c", ${JSON.stringify(command)}]], cwd: "/", busy: async () => ${JSON.stringify(busy)} });
    console.log("it " + how); process.exit();`;
  child = spawn(process.execPath, ["--experimental-strip-types", "--input-type=module", "-e", script]);
  for (const stream of [child.stdout!, child.stderr!]) stream.setEncoding("utf8").on("data", (chunk) => (out += chunk));
  await shows("hello");
}
const shows = (text: string) => vi.waitFor(() => expect(out).toContain(text), { timeout: 5000 });

it("stops on Ctrl-C", async () => {
  await start(null);
  child.kill("SIGINT");
  await shows("it stopped");
});

it("takes a second Ctrl-C when something is going on, and counts one that npx repeats once", async () => {
  await start("shop-1 is at work");
  child.kill("SIGINT");
  await shows("shop-1 is at work. Ctrl-C again");
  child.kill("SIGINT");
  await new Promise((resolve) => setTimeout(resolve, 600));
  expect(out).not.toContain("it stopped");
  child.kill("SIGINT");
  await shows("it stopped");
});

it("stops when the terminal closes, whatever is going on", async () => {
  await start("shop-1 is at work");
  child.kill("SIGHUP");
  await shows("it stopped");
});

it("ends when there's nothing left to show", async () => {
  await start(null, "echo hello");
  await shows("it ended");
});
