<template>
  <ContentWidth variant="full">
    <AdminPageTitle class="mb-4">{{ t(strings.health_page_title) }}</AdminPageTitle>
    <AdminPanel data-test="diagnostics-health">
      <template #title>
        <h2>{{ t(strings.health_title) }}</h2>
      </template>
      <template #actions>
        <v-btn
          icon="mdi-refresh"
          variant="text"
          size="small"
          :title="t(strings.health_recheck)"
          :aria-label="t(strings.health_recheck)"
          :loading="health.isFetching.value"
          @click="health.refetch()"
        />
      </template>
      <v-table v-if="health.data.value">
        <thead>
          <tr>
            <th style="width: 40px" aria-hidden="true" />
            <th>{{ t(strings.health_cols.check) }}</th>
            <th>{{ t(strings.health_cols.reading) }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in health.data.value.health.checks" :key="c.name" :data-test="`health-${c.name}`">
            <td><StatusIcon :tone="c.status" /></td>
            <td><code>{{ c.name }}</code></td>
            <td>{{ c.summary }}</td>
          </tr>
        </tbody>
      </v-table>
    </AdminPanel>

  </ContentWidth>
</template>

<script setup lang="ts">
import { useReverseT } from "#i18n.ts";
import { useHealthPageLoader } from "./Health.loader.ts";
import AdminPageTitle from "@saflib/vue/components/admin/AdminPageTitle.vue";
import AdminPanel from "@saflib/vue/components/admin/AdminPanel.vue";
import ContentWidth from "@saflib/vue/components/ContentWidth.vue";
import StatusIcon from "#internal/components/StatusIcon.vue";
import { ops_diagnostics as strings } from "./Diagnostics.strings.ts";

const { t } = useReverseT();

const { health } = useHealthPageLoader();
</script>
