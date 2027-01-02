import { describe, expect, it } from "vitest";
import { parseClaudeTokenRef, parseProducts } from "./products.ts";

const entry = {
  id: "shop",
  name: "Shop",
  repo: "shop-repo",
  api: "https://api.shop.example/",
  op_ref: "op://Private/shop/credential",
};
const parse = (...products: unknown[]) => parseProducts(JSON.stringify({ products }));

describe("parseProducts", () => {
  it("reads entries, dropping trailing slashes from URLs", () => {
    expect(parse(entry, { ...entry, id: "blog", admin: "https://admin.blog.example/" })).toEqual([
      { ...entry, api: "https://api.shop.example" },
      { ...entry, id: "blog", api: "https://api.shop.example", admin: "https://admin.blog.example" },
    ]);
  });

  it.each([
    ["a missing field", [{ ...entry, api: undefined }], /products\[0\] \(shop\): "api" is required/],
    ["a bad id", [{ ...entry, id: "../x" }], /"id" must be lowercase/],
    ["a repeated id", [entry, entry], /products\[1\] \(shop\): "id" is used twice/],
    ["a URL that isn't http", [{ ...entry, api: "file:///etc" }], /"api" must be an http/],
  ])("refuses %s", (_name, products, message) => {
    expect(() => parse(...products)).toThrow(message);
  });

  it("refuses a token in place of a 1Password reference, without repeating it", () => {
    const attempt = () => parse({ ...entry, op_ref: "safops_secret" });
    expect(attempt).toThrow(/not the token itself/);
    expect(attempt).not.toThrow(/safops_secret/);
  });
});

describe("parseClaudeTokenRef", () => {
  it("takes a 1Password reference, and never repeats a token given instead", () => {
    expect(parseClaudeTokenRef('{"claude_token_ref":"op://Private/Claude/credential"}')).toBe("op://Private/Claude/credential");
    const attempt = () => parseClaudeTokenRef('{"claude_token_ref":"sk-secret"}');
    expect(attempt).toThrow(/not the token itself/);
    expect(attempt).not.toThrow(/sk-secret/);
  });
});
