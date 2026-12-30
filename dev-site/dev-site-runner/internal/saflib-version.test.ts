import { expect, it } from "vitest";
import { publicUrl } from "./saflib-version.ts";

it.each([
  ["git@github.com:me/lib.git", "https://github.com/me/lib.git"],
  ["ssh://git@github.com/me/lib", "https://github.com/me/lib"],
  ["https://github.com/me/lib.git", "https://github.com/me/lib.git"],
  ["/src/lib.git", "/src/lib.git"],
])("fetches %s from %s, which needs no key", (remote, url) => {
  expect(publicUrl(remote)).toBe(url);
});
