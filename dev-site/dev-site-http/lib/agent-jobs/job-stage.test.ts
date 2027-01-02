import { expect, it } from "vitest";
import { jobStage, type BranchFacts } from "./job-stage.ts";

const none: BranchFacts = { head: null, landing: null, landed: false, deployment: null, products: { running: [], others: [] } };
const idle = { status: "idle" as const, turn_failed: false };
const reviewable = { ...none, head: "a" };
const landed = { ...reviewable, landed: true };

it.each<[string, Parameters<typeof jobStage>[0], BranchFacts, string, string | null]>([
  ["being made", { ...idle, status: "preparing" }, none, "setting-up", null],
  ["that couldn't be", { ...idle, status: "failed" }, none, "failed", null],
  ["in a turn, whatever its branch", { ...idle, status: "working" }, landed, "working", null],
  ["that only answered", idle, none, "reply", null],
  ["whose turn failed", { ...idle, turn_failed: true }, { ...none, head: "a" }, "reply", "Its last turn didn't finish."],
  ["with commits", idle, reviewable, "review", null],
  ["being landed", idle, { ...reviewable, landing: { commit: "a", status: "running", log: "Pushed\n  waiting for CI to start\n" } }, "landing", "Waiting for CI to start"],
  ["that didn't land", idle, { ...reviewable, landing: { commit: "a", status: "failed", log: "CI failed on x: unit-tests" } }, "land-failed", "CI failed on x: unit-tests"],
  ["changed since it didn't land", idle, { ...reviewable, head: "b", landing: { commit: "a", status: "failed", log: "x" } }, "review", null],
  ["merged by hand while it was being landed", idle, { ...landed, landing: { commit: "a", status: "running", log: "" } }, "done", "Landed."],
  ["landed, in no product yet", idle, { ...landed, products: { running: [], others: ["Shop"] } }, "deploy", null],
  ["being deployed, though one product runs it already", idle, { ...landed, deployment: { status: "deploying", log: "== Deploying blog/deploy\n" }, products: { running: ["Shop"], others: ["Blog"] } }, "deploying", "== Deploying blog/deploy"],
  ["deployed only in part", idle, { ...landed, deployment: { status: "failed", log: "" }, products: { running: ["Shop"], others: ["Blog"] } }, "deploy", "The last deploy didn't finish. Running in Shop, not in Blog."],
  ["tried out in production", idle, { ...reviewable, products: { running: ["Shop"], others: [] } }, "review", "Running in Shop, without having landed."],
  ["running in some", idle, { ...landed, products: { running: ["Shop", "Blog"], others: ["Wiki"] } }, "done", "Running in Shop and Blog, not in Wiki."],
])("knows what's next for one %s", (_, job, facts, name, detail) => {
  expect(jobStage(job, facts)).toEqual({ name, detail });
});
