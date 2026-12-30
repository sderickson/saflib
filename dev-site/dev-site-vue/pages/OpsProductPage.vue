<template>
  <v-container fluid>
    <div class="d-flex flex-wrap align-center ga-3 mb-2">
      <router-link to="/ops" class="text-body-2">All products</router-link>
      <h1 class="text-h5">{{ listed?.name ?? product }}</h1>
      <v-spacer />
      <span class="text-body-2 text-medium-emphasis">Read-only here.</span>
      <router-link :to="{ path: '/jobs', query: { target: product } }" class="text-body-2">Start a job</router-link>
      <a v-if="listed?.admin" :href="listed.admin" target="_blank" rel="noopener noreferrer" class="text-body-2">Open its admin</a>
    </div>
    <v-tabs density="compact" class="mb-4" show-arrows>
      <v-tab :to="`/ops/${product}`" exact>Overview</v-tab>
      <v-tab v-for="page in OPS_PAGES" :key="page.path" :to="`/ops/${product}/${page.path}`">{{ page.label }}</v-tab>
    </v-tabs>

    <v-alert v-if="problem" type="error" variant="tonal" data-test="ops-product-problem">{{ problem }}</v-alert>
    <OpsApiScope v-else :key="product" :base-path="`/api/ops/products/${product}`" read-only>
      <AdminScope>
        <router-view />
      </AdminScope>
    </OpsApiScope>
  </v-container>
</template>

<script setup lang="ts">
/** One product's ops pages, the same ones its admin has, read through the dev site's server. */
import { computed } from "vue";
import { useOpsProducts } from "@saflib/dev-site-sdk/requests/ops-products/list";
import OpsApiScope from "@saflib/ops-vue/components/OpsApiScope.vue";
import AdminScope from "@saflib/vue/components/admin/AdminScope.vue";
import { OPS_PAGES } from "../ops-pages.ts";

const props = defineProps<{ subdomain: string; product: string }>();

const products = useOpsProducts(props.subdomain);
const listed = computed(() => products.data.value?.products.find((p) => p.id === props.product));
// The pages load without waiting for this; it replaces them once it's known they can't.
const problem = computed(() => {
  if (!products.data.value) return null;
  if (!listed.value) return "This dev site has no such product.";
  return listed.value.state === "ok" ? null : listed.value.message;
});
</script>
