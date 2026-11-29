import { makeReverseTComposable } from "@saflib/vue/lib/strings";
import { account_strings } from "./strings.ts";

export const { useReverseT } = makeReverseTComposable(
  account_strings,
);
