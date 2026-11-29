import { makeReverseTComposable } from "@saflib/vue/lib/strings";
import { email_vue_strings } from "./strings.ts";

export const { useReverseT } = makeReverseTComposable(email_vue_strings);
