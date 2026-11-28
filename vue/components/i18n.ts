import { makeReverseTComposable } from "../src/strings.ts";
import { saflib_vue_component_strings } from "./strings.ts";

export const { useReverseT } = makeReverseTComposable(saflib_vue_component_strings);
