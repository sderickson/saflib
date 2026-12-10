<template>
  <v-app>
    <v-app-bar height="90" class="px-4 border-b" v-if="mounted">
      <v-app-bar-title>
        <a :href="toHref(logoLink)" class="logo-link text-decoration-none">
          {{ base_layout.nav_title }}
        </a>
      </v-app-bar-title>

      <v-toolbar-items class="d-none d-md-block">
        <v-btn
          v-for="link in navLinks"
          :key="`${link.subdomain}:${link.path}`"
          variant="text"
          class="text-uppercase font-weight-regular"
          :href="toHref(link, link.options)"
        >
          {{ link.name }}
        </v-btn>
        <v-btn
          v-if="showSupport && isLoggedIn"
          variant="text"
          class="text-uppercase font-weight-regular"
          data-test="nav-help"
          @click="supportOpen = true"
        >
          {{ base_layout.nav_help }}
        </v-btn>
      </v-toolbar-items>

      <template #append>
        <slot name="app-bar-append" />
        <v-app-bar-nav-icon
          class="d-md-none mr-4"
          @click="mobileNavOpen = !mobileNavOpen"
        >
          <v-icon v-if="!mobileNavOpen">mdi-menu</v-icon>
          <v-icon v-else>mdi-close</v-icon>
        </v-app-bar-nav-icon>
      </template>
    </v-app-bar>

    <v-navigation-drawer
      v-model="mobileNavOpen"
      disable-resize-watcher
      location="top"
      :width="mobileNavOpen ? '285' : '0'"
    >
      <v-list-item
        v-for="link in navLinks"
        :key="link.name"
        :title="link.name"
        class="text-uppercase text-center py-4"
        :href="toHref(link, link.options)"
      />
      <v-list-item
        v-if="showSupport && isLoggedIn"
        :title="base_layout.nav_help"
        class="text-uppercase text-center py-4"
        @click="
          supportOpen = true;
          mobileNavOpen = false;
        "
      />
    </v-navigation-drawer>

    <v-navigation-drawer v-if="hasSidebar" permanent width="200">
      <v-list nav>
        <v-list-item
          v-for="link in sidebarLinks"
          :key="`${link.subdomain}:${link.path}`"
          :href="toHref(link)"
          :title="link.name"
          variant="text"
        />
        <template v-if="devSidebarLinks && devSidebarLinks.length > 0">
          <v-divider class="my-2" />
          <v-list-subheader>{{
            base_layout.dev_sidebar_title
          }}</v-list-subheader>
          <v-list-item
            v-for="link in devSidebarLinks"
            :key="`${link.subdomain}:${link.path}`"
            :href="toHref(link)"
            :title="link.name"
            variant="text"
          />
        </template>
      </v-list>
    </v-navigation-drawer>

    <v-main>
      <slot />
    </v-main>

    <SupportDialog
      v-if="showSupport && isLoggedIn"
      v-model="supportOpen"
      :ticket-href="supportTicketHref"
    />
  </v-app>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { base_layout } from "./BaseLayout.strings.ts";
import {
  linkToHrefWithHost,
  type Link,
  type LinkOptions,
} from "@saflib/links";
import { authLinks } from "@saflib/ory-kratos-sdk/links";
import { accountLinks, adminLinks, appLinks } from "@saflib/base-links";
import { useSiteAdmin } from "#composables/useSiteAdmin.ts";
import { useRequireAuth } from "#composables/useRequireAuth.ts";
import SupportDialog from "@saflib/support-vue/components/SupportDialog.vue";
import { useSupportDialog } from "@saflib/support-vue/composables/support-dialog";

type SidebarLink = Link & { name: string };

const props = defineProps<{
  /** When true, redirect to login with `return_to` if the session resolves unauthenticated. */
  requireAuth?: boolean;
  sidebarLinks?: SidebarLink[];
  /** Development-only observability links (Loki, Prometheus, etc. in production). */
  devSidebarLinks?: SidebarLink[];
  /**
   * Show "Help" when signed in: the support dialog, which files a ticket with
   * the page's context. The SPA registers `support_vue_strings`.
   */
  showSupport?: boolean;
}>();

// Shared, so pages can open it too (useSupportDialog().open()).
const { isOpen: supportOpen } = useSupportDialog();
const supportTicketHref = (id: string) =>
  linkToHrefWithHost(accountLinks.supportTicket!, { params: { id } });

const hasSidebar = computed(
  () =>
    (props.sidebarLinks?.length ?? 0) > 0 ||
    (props.devSidebarLinks?.length ?? 0) > 0,
);

const { session } = useRequireAuth(() => props.requireAuth);
const { isSiteAdmin } = useSiteAdmin();

const isLoggedIn = computed(() => !!session.value);

const mobileNavOpen = ref(false);

const mounted = ref(false);
onMounted(() => {
  mounted.value = true;
});

const toHref = (link: Link, options?: LinkOptions) => {
  void mounted.value;
  return linkToHrefWithHost(link, options);
};

type LinkWithName = Link & { name: string; options?: LinkOptions };

const logoLink = computed<Link>(() =>
  isLoggedIn.value ? appLinks.home : { subdomain: "root", path: "/" },
);

const navLinks = computed<LinkWithName[]>(() => {
  if (!isLoggedIn.value) {
    // Land in the app after signing in, not on a "you're logged in" page.
    const options = {
      params: { return_to: linkToHrefWithHost(appLinks.home) },
    };
    return [
      { ...authLinks.newLogin, name: base_layout.nav_login, options },
      {
        ...authLinks.newRegistration,
        name: base_layout.nav_sign_up,
        options,
      },
    ];
  }

  const links: LinkWithName[] = [
    { ...appLinks.home, name: base_layout.nav_app },
    { ...accountLinks.home, name: base_layout.nav_account },
  ];

  if (isSiteAdmin.value) {
    links.push({ ...adminLinks.home, name: base_layout.nav_admin });
  }

  links.push({ ...authLinks.logout, name: base_layout.nav_logout });
  return links;
});
</script>
