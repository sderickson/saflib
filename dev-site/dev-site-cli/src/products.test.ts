import { describe, expect, it } from "vitest";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { findGithubTokenRef, parseClaudeTokenRef, parseGithubTokenRef, parseProducts } from "./products.ts";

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

describe("the GitHub token's reference", () => {
  it("is optional, and a token given instead is never repeated", () => {
    expect(parseGithubTokenRef("{}")).toBeNull();
    const attempt = () => parseGithubTokenRef('{"github_token_ref":"ghp_secret"}');
    expect(attempt).toThrow(/not the token itself/);
    expect(attempt).not.toThrow(/ghp_secret/);
  });

  it("is found in a folder above the repository, not in the repository", () => {
    const root = mkdtempSync(path.join(tmpdir(), "products-"));
    const repo = path.join(root, "shop");
    mkdirSync(repo);
    writeFileSync(path.join(root, "saf-products.json"), '{"github_token_ref":"op://Private/GitHub/credential"}');
    writeFileSync(path.join(repo, "saf-products.json"), '{"github_token_ref":"op://Private/Other/credential"}');
    expect(findGithubTokenRef(repo)).toBe("op://Private/GitHub/credential");
  });
});
