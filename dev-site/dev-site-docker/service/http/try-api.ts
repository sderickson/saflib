/** The API of `npm run dev-site:try`, which starts it again when its code changes. Settings are in the environment, as for the real one. */
import { setServiceName } from "@saflib/node";
import { startDevSiteService, typedEnv } from "./index.ts";

setServiceName("dev-site");
await startDevSiteService(typedEnv, { logLabel: "dev-site:try", onHost: true });
