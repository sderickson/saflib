import { makeReverseTComposable } from "@saflib/vue";
import { ops_vue_strings } from "./strings.ts";

export const { useReverseT } = makeReverseTComposable(ops_vue_strings);
