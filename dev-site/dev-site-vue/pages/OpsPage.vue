<template>
  <v-container fluid class="ops-page">
    <div class="d-flex align-center justify-space-between mb-3">
      <h1 class="text-h5">Ops</h1>
      <div class="d-flex align-center ga-2 text-body-2 text-medium-emphasis">
        <span v-if="query.dataUpdatedAt.value">Checked {{ timeAgo(new Date(query.dataUpdatedAt.value).toISOString(), now) }}</span>
        <v-btn size="small" variant="text" :loading="query.isFetching.value" @click="query.refetch()">Check again</v-btn>
      </div>
    </div>

    <v-alert v-if="query.error.value" type="error" variant="tonal" class="mb-3">
      Couldn't load the products: {{ query.error.value.message }}
    </v-alert>
    <v-progress-linear v-if="query.isLoading.value" indeterminate aria-label="Asking each product" />

    <v-alert v-if="data && !data.configured" type="info" variant="tonal">
      This dev site doesn't know about your products. Start it from the folder your repositories are in, with
      <code>npx --prefix saflib saf-dev-site up</code>.
    </v-alert>

    <div v-else-if="data" class="ops-table-scroll">
      <table class="ops-table">
        <thead>
          <tr>
            <th scope="col">Product</th>
            <th v-for="column in OPS_COLUMNS" :key="column.key" scope="col">{{ column.label }}</th>
            <th scope="col">Also needs a look</th>
            <th scope="col">Last deploy</th>
            <th scope="col" title="How far its main branch's saflib is behind the latest">saflib behind</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="product in data.products" :key="product.id" data-test="ops-row">
            <th scope="row">
              <span class="ops-status">
                <v-icon :icon="TONES[product.tone].icon" :color="TONES[product.tone].color" size="18" role="img" :aria-label="TONES[product.tone].label" />
                <router-link :to="`/ops/${product.id}`">{{ product.name }}</router-link>
              </span>
            </th>
            <template v-if="product.state === 'ok'">
              <td v-for="column in OPS_COLUMNS" :key="column.key">
                <span v-if="!columnTile(product, column.key)" class="text-disabled" title="Not reported by this product">–</span>
                <router-link v-else :to="tilePage(product.id, column.key)!" class="ops-status ops-cell" :title="columnTile(product, column.key)!.detail">
                  <v-icon
                    :icon="TONES[columnTile(product, column.key)!.tone].icon"
                    :color="TONES[columnTile(product, column.key)!.tone].color"
                    size="16"
                    role="img"
                    :aria-label="TONES[columnTile(product, column.key)!.tone].label"
                  />
                  <span v-if="columnTile(product, column.key)!.tone !== 'ok'">{{ columnTile(product, column.key)!.value }}</span>
                </router-link>
              </td>
              <td>
                <div v-for="item in otherAttention(product)" :key="`${item.kind}-${item.key}-${item.summary}`">
                  <router-link v-if="tilePage(product.id, item.key)" :to="tilePage(product.id, item.key)!" class="ops-cell">{{ item.summary }}</router-link>
                  <template v-else>{{ item.summary }}</template>
                </div>
              </td>
            </template>
            <td v-else :colspan="OPS_COLUMNS.length + 1">
              <strong>{{ STATES[product.state] }}</strong> · {{ product.message }}
            </td>
            <td class="ops-nowrap">
              <span v-if="product.last_deploy" :title="product.last_deploy.commit ?? undefined">{{ timeAgo(product.last_deploy.at, now) }}</span>
              <span v-else class="text-disabled">–</span>
              <v-chip v-if="product.last_deploy?.landed === false" size="x-small" color="warning" class="ml-1" title="What it runs isn't on the main branch: a branch being tried out, or a deploy from a checkout that hadn't landed">Not on main</v-chip>
            </td>
            <td class="ops-nowrap" data-test="ops-saflib">
              <span v-if="!product.saflib" class="text-disabled" title="Not known">–</span>
              <span v-else :title="`On main: ${product.saflib.commit.slice(0, 9)} ${product.saflib.subject}`">
                <v-icon v-if="!saflibBehind(product.saflib)" v-bind="{ icon: TONES.ok.icon, color: TONES.ok.color }" size="16" role="img" aria-label="Up to date" />
                <template v-else>{{ saflibBehind(product.saflib) }}</template>
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </v-container>
</template>

<script setup lang="ts">
/** Every product's ops status, a row each and worst first, for a dev site started with `saf-dev-site up`. */
import { computed, onUnmounted, ref } from "vue";
import { useOpsProducts } from "@saflib/dev-site-sdk/requests/ops-products/list";
import { columnTile, OPS_COLUMNS, otherAttention, saflibBehind, tilePage, timeAgo } from "../ops-table.ts";

const props = defineProps<{ subdomain: string }>();

const TONES = {
  ok: { icon: "mdi-check-circle", color: "success", label: "OK" },
  todo: { icon: "mdi-circle-small", color: undefined, label: "To do" },
  warn: { icon: "mdi-alert", color: "warning", label: "Warning" },
  bad: { icon: "mdi-close-circle", color: "error", label: "Needs action" },
} as const;
const STATES = { unreachable: "Not answering", "signed-out": "Signed out", error: "Couldn't check" } as const;

const query = useOpsProducts(props.subdomain);
const data = computed(() => query.data.value);

const now = ref(Date.now());
const timer = setInterval(() => (now.value = Date.now()), 30_000);
onUnmounted(() => clearInterval(timer));
</script>

<style scoped>
.ops-table-scroll {
  overflow-x: auto;
}
.ops-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}
.ops-table th,
.ops-table td {
  padding: 10px 8px;
  text-align: left;
  vertical-align: top;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.ops-table thead th {
  white-space: nowrap;
  font-weight: 500;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.ops-table tbody tr:hover {
  background: rgba(var(--v-theme-on-surface), 0.03);
}
.ops-status {
  display: inline-flex;
  align-items: flex-start;
  gap: 6px;
}
.ops-cell {
  color: inherit;
  text-decoration: none;
}
.ops-cell:hover,
.ops-cell:focus-visible {
  text-decoration: underline;
}
.ops-status .v-icon {
  margin-top: 1px;
}
.ops-table tbody th,
.ops-nowrap {
  white-space: nowrap;
}
</style>
