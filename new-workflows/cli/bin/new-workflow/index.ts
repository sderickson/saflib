#!/usr/bin/env -S node --experimental-strip-types --disable-warning=ExperimentalWarning
import { setupContext } from "@saflib/commander";
import { setServiceName } from "@saflib/node";
import { newWorkflowsDbManager } from "@saflib/new-workflows-db/instances";
import { registry } from "../../registry.ts";
import { runNewWorkflowCli } from "../../index.ts";

setServiceName("new-workflow");

process.env.DEPLOYMENT_NAME ??= "local";
process.env.ALLOW_DB_CREATION ??= "true";

setupContext({ serviceName: "new-workflow" }, () => {
  const dbKey = newWorkflowsDbManager.connect({ onDisk: true });
  void runNewWorkflowCli(registry, dbKey);
});
