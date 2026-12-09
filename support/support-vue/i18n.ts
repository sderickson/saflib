import { makeReverseTComposable } from "@saflib/vue/lib/strings";
import { support_vue_strings } from "./strings.ts";

export const { useReverseT } = makeReverseTComposable(support_vue_strings);
