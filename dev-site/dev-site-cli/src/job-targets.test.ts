import { expect, it } from "vitest";
import { productRepos } from "./job-targets.ts";

const product = (id: string, repo: string) => ({ id, name: id.toUpperCase(), repo, api: "https://api.example.com", op_ref: "op://a/b/c" });

it("lists each repository once, with the products in it", () => {
  const products = [product("shop", "store-2026"), product("blog", "Writing_Site"), product("checkout", "./store-2026/")];
  expect(productRepos(products, "/src/saf-products.json")).toEqual([
    { id: "store-2026", name: "store-2026", repo: "/src/store-2026", products: [{ id: "shop", name: "SHOP" }, { id: "checkout", name: "CHECKOUT" }] },
    { id: "writing-site", name: "Writing_Site", repo: "/src/Writing_Site", products: [{ id: "blog", name: "BLOG" }] },
  ]);
});

it("won't have two called the same", () => {
  expect(() => productRepos([product("a", "one/app"), product("b", "two/app")], "/src/f.json")).toThrow("/src/two/app");
  expect(() => productRepos([product("a", "other/saflib")], "/src/f.json")).toThrow("Rename");
});
