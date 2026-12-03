import { AsyncLocalStorage } from "async_hooks";
import type { DbKey } from "@saflib/drizzle";
import type { JobsMap } from "./lib/types.ts";

export const cronServiceStorage = new AsyncLocalStorage<{
  dbKey: DbKey;
  jobs: JobsMap;
}>();
