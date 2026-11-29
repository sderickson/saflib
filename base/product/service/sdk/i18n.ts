import { makeReverseTComposable } from "@saflib/vue/lib/strings";
import { base_sdk_strings } from "./strings.ts";

export const { useReverseT } = makeReverseTComposable(base_sdk_strings);
