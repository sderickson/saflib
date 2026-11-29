import { makeReverseTComposable } from "@saflib/vue/lib/strings";
import { __subdomain_name___strings } from "./strings.ts";

export const { useReverseT } = makeReverseTComposable(
  __subdomain_name___strings,
);
