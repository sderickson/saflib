import { makeReverseTComposable } from "@saflib/vue/lib/strings";
import { app_strings } from "./strings.ts";

export const { useReverseT } = makeReverseTComposable(
  app_strings,
);
