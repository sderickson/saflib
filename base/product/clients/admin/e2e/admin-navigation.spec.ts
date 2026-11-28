import { expect } from "@playwright/test";
import { test as base } from "@playwright/test";
import { getUniqueEmail, getUniqueId } from "@saflib/playwright";
import {
  registrationPageFixture,
  type RegistrationPageFixture,
} from "@saflib/ory-kratos-spa/fixtures";
import {
  baseFixture,
  type BaseFixture,
} from "@saflib/base-clients-common/fixtures";
import { adminLinks } from "@saflib/base-links";
import { home as homeStrings } from "#pages/home/Home.strings.ts";
import { ory_kratos_vue_strings } from "@saflib/ory-kratos-vue/strings";
const usersStrings = ory_kratos_vue_strings.users_page;

type AdminNavigationFixtures = {
  baseApp: BaseFixture;
  registrationPage: RegistrationPageFixture;
};

const test = base.extend<AdminNavigationFixtures>({
  baseApp: baseFixture,
  registrationPage: registrationPageFixture,
});

function protocol(): string {
  return process.env.PROTOCOL ?? "http";
}

function domain(): string {
  return process.env.DOMAIN ?? "docker.localhost";
}

function adminUrl(path: string): string {
  return `${protocol()}://admin.${domain()}${path}`;
}

/**
 * Only pages that render for a plain registered (unverified, non-admin) session.
 * Cron/jobs/audit need verified site-admin (+ MFA); emails/logs/metrics/events
 * are development-deployment-only and must stay out of prod builds.
 */
const sidebarPages: {
  path: string;
  assert: (page: import("@playwright/test").Page) => Promise<void>;
}[] = [
  {
    path: adminLinks.home.path,
    assert: async (page) => {
      await expect(
        page.getByRole("heading", { name: homeStrings.title }),
      ).toBeVisible();
    },
  },
  {
    path: adminLinks.users.path,
    assert: async (page) => {
      await expect(
        page.getByRole("heading", { name: usersStrings.title }),
      ).toBeVisible();
    },
  },
];

test("admin navigation smoke", async ({
  page,
  baseApp,
  registrationPage,
}) => {
  test.setTimeout(180_000);

  const email = getUniqueEmail();
  // Unique password so Kratos HIBP / breach checks do not reject registration.
  const password = `Saf-E2e-${getUniqueId()}-Aa1!`;

  await baseApp.step("Register a session", async () => {
    await registrationPage.gotoRegistration();
    await registrationPage.toBeVisible();
    await registrationPage.completeRegistration(email, password);
    // Registration creates a session; leave the registration flow before admin.
    await expect(page).not.toHaveURL(/registration/, { timeout: 60_000 });
  });

  await baseApp.step("Open admin home", async () => {
    await page.goto(adminUrl(adminLinks.home.path));
    await expect(
      page.getByRole("heading", { name: homeStrings.title }),
    ).toBeVisible({ timeout: 30_000 });
  });

  for (const entry of sidebarPages) {
    await baseApp.step(`Visit ${entry.path}`, async () => {
      await page.goto(adminUrl(entry.path));
      await entry.assert(page);
    });
  }

  await baseApp.step("Users search updates the URL", async () => {
    await page.goto(adminUrl(adminLinks.users.path));
    await expect(
      page.getByRole("heading", { name: usersStrings.title }),
    ).toBeVisible();
    await page.getByLabel(usersStrings.search).fill("nobody-here");
    await expect(page).toHaveURL(/q=nobody-here/);
  });
});
