import { setTimeout as sleep } from "node:timers/promises";
import type { Command } from "commander";
import { runnerClient } from "../../src/runner-process.ts";

const DEFAULT_MODEL = "claude-opus-5-6";

/** Without control characters, which could otherwise rewrite what the terminal shows. */
const printable = (text: string) => text.replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g, "");

/** Prints a job's conversation from event `after` until its turn ends. */
async function follow(id: string, after: number): Promise<void> {
  for (;;) {
    const { job, events } = await runnerClient().get(id, after);
    for (const event of events) {
      if (event.kind !== "you") console.log(printable(event.kind === "tool" ? `  · ${event.text}` : event.text));
      after = event.n;
    }
    if (job.status === "idle" || job.status === "failed") {
      if (job.status === "failed") process.exitCode = 1;
      return;
    }
    await sleep(1000);
  }
}

export const addJobCommand = (program: Command) => {
  const job = program
    .command("job")
    .description(
      "Hand work to a Claude agent in its own container; the dev site's Jobs page does the same. It gets a clone of the repository on a new branch and can read its products' ops APIs; it can't push, and reaches nothing else but Claude and npm. Its commits are copied to that branch in your checkout after each turn.",
    );

  job
    .command("start <repo> <message>")
    .description('Start a job on a repository (its folder\'s name) and follow its first turn. It updates to the latest saflib first.')
    .option("--from-checkout", "Start its branch from what's checked out, rather than the main branch")
    .option("--model <model>", "The Claude model", DEFAULT_MODEL)
    .action(async (target: string, message: string, options: { fromCheckout?: boolean; model: string }) => {
      const base = options.fromCheckout ? "current" : "main";
      const { job } = await runnerClient().create({ target, message, model: options.model, base });
      console.log(`${job.id}: setting up, on ${job.branch}`);
      await follow(job.id, 0);
    });

  job
    .command("send <job> <message>")
    .description("Follow up on a job, and follow its turn. It remembers the conversation.")
    .action(async (id: string, message: string) => {
      const after = (await runnerClient().get(id)).events.at(-1)?.n ?? 0;
      await runnerClient().send(id, message);
      await follow(id, after);
    });

  job
    .command("list")
    .description("List jobs.")
    .action(async () => {
      for (const j of (await runnerClient().list()).jobs) {
        console.log(`${j.id}  ${j.status}  ${j.branch}  ${printable(j.title)}`);
      }
    });

  job
    .command("stop <job>")
    .description("Stop a job, and the turn it's in, freeing its memory. Its work and conversation are kept.")
    .action(async (id: string) => {
      await runnerClient().stop(id);
    });

  job
    .command("delete <job>")
    .description("Delete a job, its clone and its conversation, after a day in which `restore` brings it back. Its branch in your checkout stays.")
    .option("--force", "Even with work that isn't in your checkout")
    .action(async (id: string, options: { force?: boolean }) => {
      await runnerClient().delete(id, { force: options.force, by: "cli" });
    });

  job
    .command("restore <job>")
    .description("Bring back a job deleted in the last day.")
    .action(async (id: string) => {
      await runnerClient().restore(id);
    });
};
