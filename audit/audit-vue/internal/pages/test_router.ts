import { createRouter, createMemoryHistory } from "vue-router";
import AuditLogPage from "#internal/pages/audit-log/AuditLogPage.vue";

export const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: "/audit", component: AuditLogPage }],
});
