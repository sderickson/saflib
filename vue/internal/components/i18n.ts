import { makeReverseTComposable } from "#lib/strings.ts";
import { saflib_vue_component_strings } from "#components/strings.ts";

export const { useReverseT } = makeReverseTComposable(saflib_vue_component_strings);
