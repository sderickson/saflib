import { makeReverseTComposable } from "@saflib/vue";
import { audit_vue_strings } from "./strings.ts";

export const { useReverseT } = makeReverseTComposable(audit_vue_strings);
