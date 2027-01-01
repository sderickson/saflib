import { createHandler } from "@saflib/express";
import { askRunner } from "../../lib/runner.ts";

/** Delete an agent job, its clone and its conversation; it can be restored for a day. */
export const deleteAgentJobHandler = createHandler(async (req, res) => {
  // A boolean once validated against the spec, a string otherwise.
  const force = String(req.query.force) === "true";
  await askRunner((runner) => runner.delete(req.params.id as string, { force, by: "site" }));
  res.status(204).end();
});
