<template>
  <v-app>
    <v-app-bar density="compact" flat border>
      <v-btn
        icon="mdi-home"
        variant="text"
        to="/"
        title="Home"
        aria-label="Home"
      />
      <v-app-bar-title class="text-body-2 font-weight-medium">
        {{ title }}
      </v-app-bar-title>
      <v-spacer />
      <v-chip
        v-if="sharing?.read_only"
        size="small"
        variant="tonal"
        class="mr-2"
        title="This is the dev site's shared view: changes are refused here"
      >
        Read-only
      </v-chip>
      <ScanStatus />
      <v-btn
        v-if="!sharing?.read_only"
        :variant="navActive('ops') ? 'tonal' : 'text'"
        :color="navActive('ops') ? 'primary' : undefined"
        to="/ops"
      >
        Ops
      </v-btn>
      <v-btn
        v-if="!sharing?.read_only"
        :variant="navActive('jobs') ? 'tonal' : 'text'"
        :color="navActive('jobs') ? 'primary' : undefined"
        to="/jobs"
      >
        Jobs
      </v-btn>
      <v-btn
        :variant="navActive('review') ? 'tonal' : 'text'"
        :color="navActive('review') ? 'primary' : undefined"
        to="/review"
      >
        Review
      </v-btn>
      <v-btn
        :variant="navActive('history') ? 'tonal' : 'text'"
        :color="navActive('history') ? 'primary' : undefined"
        to="/history"
      >
        History
      </v-btn>
      <v-btn
        :variant="navActive('checkout') ? 'tonal' : 'text'"
        :color="navActive('checkout') ? 'primary' : undefined"
        to="/checkout"
      >
        Checkout
      </v-btn>
      <v-btn
        :variant="navActive('build') ? 'tonal' : 'text'"
        :color="navActive('build') ? 'primary' : undefined"
        to="/build"
      >
        Build
      </v-btn>
      <AgentSettingsMenu />
    </v-app-bar>
    <v-main class="dev-site-main">
      <router-view />
    </v-main>
    <template v-if="sharing && !sharing.read_only">
      <LandSheet subdomain="" />
      <DeploySheet subdomain="" />
    </template>
  </v-app>
</template>

<script setup lang="ts">
import { inject } from "vue";
import { useRoute } from "vue-router";
import AgentSettingsMenu from "../components/AgentSettingsMenu.vue";
import DeploySheet from "../components/review/DeploySheet.vue";
import LandSheet from "../components/review/LandSheet.vue";
import ScanStatus from "../components/ScanStatus.vue";
import { useSharing } from "../sharing.ts";

const title = inject<string>("devSiteTitle", "Dev Site");
const route = useRoute();
const { sharing } = useSharing();

function navActive(section: "ops" | "jobs" | "review" | "history" | "checkout" | "build"): boolean {
  const p = route.path;
  if (section === "ops") return p === "/ops" || p.startsWith("/ops/");
  if (section === "jobs") return p === "/jobs" || p.startsWith("/jobs/");
  if (section === "review") return p === "/review";
  if (section === "history") return p === "/history";
  if (section === "checkout") {
    return p === "/checkout" || p.startsWith("/checkout/");
  }
  // "Build" links to /build, which redirects straight to /plans — match
  // both so the nav item still highlights once that redirect lands.
  return (
    p === "/build" ||
    p.startsWith("/build/") ||
    p === "/plans" ||
    p.startsWith("/plans/")
  );
}
</script>

<style>
/*
 * The app bar stays put and the main area (`.dev-site-main`; Vuetify 4's
 * v-main has no inner wrapper) is the one scroll container:
 * ordinary pages scroll here with no setup of their own. Pages that fill
 * the viewport with their own scrolling panes (Checkout, Plans) set
 * `height: 100%` on their root and never overflow, so this doesn't affect them.
 */
html,
body,
#app {
  height: 100%;
  overflow: hidden;
}
.v-application {
  height: 100%;
}
.dev-site-main {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}
</style>
