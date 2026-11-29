import { makeReverseTComposable } from "@saflib/vue/lib/strings";
import { backupSdkStrings } from "./strings.ts";

export const { useReverseT } = makeReverseTComposable(backupSdkStrings);
