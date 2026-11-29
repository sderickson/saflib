import { makeReverseTComposable } from "@saflib/vue/lib/strings";
import { audit_vue_strings } from "./strings.ts";

export const { useReverseT } = makeReverseTComposable(audit_vue_strings);
