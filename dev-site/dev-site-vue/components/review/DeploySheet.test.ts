import { describe, expect, it, onTestFinished, vi } from "vitest";
import { http, HttpResponse } from "msw";
import type { Deployment } from "@saflib/dev-site-spec";
import { setupMockServer } from "@saflib/sdk/testing/mock";
import { stubGlobals } from "@saflib/vue/testing";
import { autoUnmountEachTest, mountTestApp } from "../../test-app.ts";
import { useDeploySheet } from "../../sheets.ts";
import DeploySheet from "./DeploySheet.vue";

const commit = "c0ffee0123456";
const plan: NonNullable<Deployment["plan"]> = {
  commit,
  deploys: [{ dir: "shop/deploy", changes: ["shop-http"], from: "abc123" }],
  servers: ["root@one"],
  skipped: [],
  warnings: ["It changes a database."],
};

describe("DeploySheet", () => {
  stubGlobals();
  autoUnmountEachTest();
  let deployment: Deployment;
  const asked: unknown[] = [];
  setupMockServer([
    http.get("*/api/deployments", () => HttpResponse.json({ problem: null, deployments: [deployment] })),
    http.put("*/api/deployments/confirm", async ({ request }) => {
      const body = (await request.json()) as { action: string };
      asked.push(body);
      deployment = body.action === "compare" ? { ...deployment, comparison: null, plan } : { ...deployment, status: "deploying", log: "== Deploying shop/deploy" };
      return HttpResponse.json({ deployment });
    }),
  ]);
  // The sheet is outside the wrapper, in the page's body.
  const find = (name: string) => document.body.querySelector<HTMLElement>(`[data-test="${name}"]`);

  it("asks before it compares, and again with what it would deploy", async () => {
    deployment = { repo: "@shop", branch: null, status: "waiting", comparison: { commit, servers: ["root@one", "root@two"] }, plan: null, log: "", ended_at: null };
    onTestFinished(() => useDeploySheet().close(deployment));
    mountTestApp(DeploySheet, { propsData: { subdomain: "test" } });
    await vi.waitFor(() => expect(find("confirm-deploy")?.textContent?.trim()).toBe("Compare"));
    expect(find("deploy-step")!.textContent).toMatch(/root@one and root@two.*Nothing is changed yet.*once for each of the 2 servers/s);
    expect(asked).toEqual([]);
    find("confirm-deploy")!.click();

    await vi.waitFor(() => expect(find("confirm-deploy")?.textContent?.trim()).toBe("Deploy c0ffee012 to production"));
    expect(find("deploy-plan")!.textContent).toContain("shop/deploy: shop-http (now at abc123)");
    expect(find("deploy-warning")!.textContent).toContain("It changes a database.");
    expect(asked).toEqual([{ repo: "@shop", action: "compare", commit }]);
    find("confirm-deploy")!.click();

    await vi.waitFor(() => expect(find("deploy")?.textContent).toContain("== Deploying shop/deploy"));
    expect(asked[1]).toEqual({ repo: "@shop", action: "deploy", commit });
  });
});
