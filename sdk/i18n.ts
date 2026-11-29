import { makeReverseTComposable } from "@saflib/vue/lib/strings";
import { sdkStrings } from "./strings.ts";

export const { useReverseT } = makeReverseTComposable(sdkStrings);
