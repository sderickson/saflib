<template>
  <ContentWidth variant="full">
    <AdminPageTitle class="mb-4">{{ t(strings.title) }}</AdminPageTitle>

    <AdminToolbar :label="t(strings.filters_label)" :active-filters="activeFilters">
      <v-btn-toggle v-model="statusChoice" mandatory density="compact" variant="text" color="primary" data-test="support-status-filter">
        <v-btn v-for="option in statusOptions" :key="option.value" :value="option.value" size="small">{{ option.title }}</v-btn>
      </v-btn-toggle>
      <template #filters>
        <v-select v-model="assigneeChoice" :items="assigneeOptions" :label="t(strings.assignee_label)" data-test="support-assignee-filter" />
      </template>
    </AdminToolbar>

    <v-data-table
      :headers="headers"
      :items="tickets"
      :loading="ticketsQuery.isFetching.value"
      :no-data-text="t(strings.empty)"
      hover
      density="comfortable"
      @click:row="(_event: unknown, row: { item: { id: string } }) => router.push(linkTo(row.item.id))"
    >
      <template #[`item.id`]="{ item }">
        <span class="text-medium-emphasis text-no-wrap" :data-test="`support-row-id-${item.id}`">{{ item.id }}</span>
      </template>
      <template #[`item.subject`]="{ item }">
        <RouterLink :to="linkTo(item.id)" class="text-decoration-none text-high-emphasis font-weight-medium" :data-test="`support-row-${item.id}`">{{ item.subject }}</RouterLink>
      </template>
      <template #[`item.user_id`]="{ item }"><UserRef :id="item.user_id" variant="compact" /></template>
      <template #[`item.status`]="{ item }">
        <v-chip size="small" :color="statusColor(item.status as 'open' | 'waiting_on_user' | 'closed')">{{ t(strings.statuses[item.status as "open" | "waiting_on_user" | "closed"]) }}</v-chip>
      </template>
      <template #[`item.work_status`]="{ item }">{{ t(ticketStrings.work_statuses[item.work_status as WorkStatus]) }}</template>
      <template #[`item.assignee_user_id`]="{ item }">
        <UserRef v-if="item.assignee_user_id" :id="item.assignee_user_id" variant="compact" />
        <span v-else class="text-medium-emphasis">{{ t(strings.nobody) }}</span>
      </template>
      <template #[`item.pending_drafts`]="{ item }">
        <v-chip v-if="item.pending_drafts" size="small" color="primary" variant="tonal">
          {{ t(strings.drafts_waiting, { count: item.pending_drafts }) }}
        </v-chip>
      </template>
      <template #[`item.updated_at`]="{ item }">{{ formatShortDateTime(item.updated_at) }}</template>
    </v-data-table>
  </ContentWidth>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute, useRouter, type RouteLocationRaw } from "vue-router";
import ContentWidth from "@saflib/vue/components/ContentWidth.vue";
import AdminPageTitle from "@saflib/vue/components/admin/AdminPageTitle.vue";
import AdminToolbar from "@saflib/vue/components/admin/AdminToolbar.vue";
import { formatShortDateTime } from "@saflib/vue/lib/date-format";
import UserRef from "@saflib/ory-kratos-vue/components/UserRef.vue";
import { useKratosSession } from "@saflib/ory-kratos-sdk";
import { useListSupportTicketsAdmin, type AdminSupportTicketFilter } from "@saflib/support-sdk/requests/admin-support/list";
import { useReverseT } from "#i18n.ts";
import { useAdminSupportTicketsLoader } from "./AdminSupportTickets.loader.ts";
import { admin_support_tickets as strings } from "./AdminSupportTickets.strings.ts";
import { admin_support_ticket as ticketStrings } from "./AdminSupportTicket.strings.ts";
import { statusColor } from "./support-status.ts";

const props = defineProps<{
  /** Where a ticket's admin page is; defaults to `<this page's path>/<id>`. */
  ticketLink?: (id: string) => RouteLocationRaw;
}>();

const { t } = useReverseT();
const route = useRoute();
const router = useRouter();
const session = useKratosSession();

// The Async wrapper waited for the default view; filters refetch from here.
useAdminSupportTicketsLoader();

type WorkStatus = keyof typeof ticketStrings.work_statuses;
type StatusChoice = "open" | "waiting_on_user" | "closed" | "all";
const statusChoice = ref<StatusChoice>("open");
const assigneeChoice = ref<"anyone" | "mine" | "unassigned">("anyone");

const statusOptions = (["open", "waiting_on_user", "closed", "all"] as const).map((value) => ({
  value,
  title: t(strings.statuses[value]),
}));
const assigneeOptions = (["anyone", "mine", "unassigned"] as const).map((value) => ({
  value,
  title: t(strings.assignees[value]),
}));

const filter = computed<AdminSupportTicketFilter>(() => {
  const myId = session.data.value?.identity?.id;
  return {
    status: statusChoice.value === "all" ? undefined : [statusChoice.value],
    assignee:
      assigneeChoice.value === "unassigned" ? "unassigned" : assigneeChoice.value === "mine" && myId ? myId : undefined,
  };
});
const ticketsQuery = useListSupportTicketsAdmin(filter);
const tickets = computed(() => ticketsQuery.data.value?.tickets ?? []);
const activeFilters = computed(() => (assigneeChoice.value === "anyone" ? 0 : 1));

const headers = computed(() => [
  { title: t(strings.columns.id), key: "id" },
  { title: t(strings.columns.subject), key: "subject" },
  { title: t(strings.columns.user), key: "user_id" },
  { title: t(strings.columns.status), key: "status" },
  { title: t(strings.columns.work), key: "work_status" },
  { title: t(strings.columns.assignee), key: "assignee_user_id" },
  { title: t(strings.columns.drafts), key: "pending_drafts" },
  { title: t(strings.columns.updated), key: "updated_at" },
]);

const linkTo = (id: string): RouteLocationRaw =>
  props.ticketLink ? props.ticketLink(id) : `${route.path.replace(/\/$/, "")}/${id}`;
</script>
