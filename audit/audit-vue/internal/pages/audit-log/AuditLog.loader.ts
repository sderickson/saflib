import { computed, inject, ref, watch, type InjectionKey, type Ref } from "vue";
import { useRoute } from "vue-router";
import type { AuditLog } from "@saflib/audit-spec/types";
import { useListAuditLogs } from "@saflib/audit-sdk/requests/audit-logs/list";
import { useSealAuditLog } from "@saflib/audit-sdk/requests/audit-logs/seal";
import { getClient } from "@saflib/audit-sdk/client";
import {
  getTanstackErrorMessage,
  handleClientMethod,
  TanstackError,
} from "@saflib/sdk";
import { showError } from "@saflib/vue/lib/snackbar";
import { audit_log as strings } from "./AuditLog.strings.ts";

const PAGE_SIZE = 50;

export type AuditLogsLoader = {
  fromInput: Ref<string>;
  /** `?user=`: only events by or for this user. */
  userFilter: Ref<string | undefined>;
  rows: Ref<AuditLog[]>;
  nextCursor: Ref<string | null>;
  spanHead: Ref<string | null>;
  spanTail: Ref<string | null>;
  spanChecked: Ref<boolean>;
  auditLogsQuery: ReturnType<typeof useListAuditLogs>;
  loadMorePending: Ref<boolean>;
  reloadFromStart: () => void;
  loadMore: () => Promise<void>;
  sealMutation: ReturnType<typeof useSealAuditLog>;
};

export function useAuditLogsLoader(): AuditLogsLoader {
  const fromInput = ref("");
  const appliedFrom = ref<string | undefined>(undefined);
  const rows = ref<AuditLog[]>([]);
  const nextCursor = ref<string | null>(null);
  const spanHead = ref<string | null>(null);
  const spanTail = ref<string | null>(null);
  const spanChecked = ref(false);
  const loadMorePending = ref(false);

  const route = useRoute();
  const userFilter = computed(() => {
    const raw = route?.query.user;
    return typeof raw === "string" && raw ? raw : undefined;
  });

  const auditLogsQuery = useListAuditLogs({
    from: appliedFrom,
    limit: ref(PAGE_SIZE),
    order: ref("desc"),
    userId: userFilter,
  });

  watch(
    () => auditLogsQuery.data.value,
    (data) => {
      if (!data) return;
      rows.value = [...data.audit_logs];
      nextCursor.value = data.next_cursor;
      spanHead.value = data.head_at;
      spanTail.value = data.tail_at;
      spanChecked.value = true;
    },
    { immediate: true },
  );

  function parseFromFilter(): { ok: true; from?: string } | { ok: false } {
    const raw = fromInput.value.trim();
    if (!raw) return { ok: true };
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) {
      showError(strings.invalid_from);
      return { ok: false };
    }
    return { ok: true, from: d.toISOString() };
  }

  function reloadFromStart() {
    const parsed = parseFromFilter();
    if (!parsed.ok) return;
    appliedFrom.value = parsed.from;
    nextCursor.value = null;
  }

  async function loadMore() {
    if (!nextCursor.value || loadMorePending.value) return;
    loadMorePending.value = true;
    try {
      const client = getClient();
      const data = await handleClientMethod(
        client.GET("/audit-logs", {
          params: {
            query: {
              ...(appliedFrom.value ? { from: appliedFrom.value } : {}),
              cursor: nextCursor.value,
              limit: PAGE_SIZE,
              order: "desc",
              ...(userFilter.value ? { user_id: userFilter.value } : {}),
            },
          },
        }),
      );
      rows.value = rows.value.concat(data.audit_logs);
      nextCursor.value = data.next_cursor;
      spanHead.value = data.head_at;
      spanTail.value = data.tail_at;
    } catch (e: unknown) {
      const message =
        e instanceof TanstackError
          ? getTanstackErrorMessage(e)
          : e instanceof Error
            ? e.message
            : String(e ?? "Unknown error");
      showError(message);
    } finally {
      loadMorePending.value = false;
    }
  }

  const sealMutation = useSealAuditLog();

  return {
    fromInput,
    userFilter,
    rows,
    nextCursor,
    spanHead,
    spanTail,
    spanChecked,
    auditLogsQuery,
    loadMorePending,
    reloadFromStart,
    loadMore,
    sealMutation,
  };
}

export const auditLogsLoaderKey: InjectionKey<AuditLogsLoader> =
  Symbol("auditLogsLoader");

export function useAuditLogsPageLoader(): AuditLogsLoader {
  return inject(auditLogsLoaderKey, null) ?? useAuditLogsLoader();
}
