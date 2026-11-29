import { makeReverseTComposable } from "@saflib/vue/lib/strings";
import { cron_vue_strings } from "./strings.ts";

export const { useReverseT } = makeReverseTComposable(cron_vue_strings);
