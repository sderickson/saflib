/**
 * The dev site's sharing switch (`GET`/`PUT /api/sharing`, served beside the
 * spec'd API): whether its read-only network listener answers, and whether
 * this page is that listener (so write actions will be refused).
 */
import { ref } from "vue";

/** As `GET /api/sharing` returns it. */
export interface SharingState {
  on: boolean;
  read_only: boolean;
  host_port: number | null;
}

const state = ref<SharingState | null>(null);
let loading: Promise<void> | null = null;

async function load(): Promise<void> {
  const res = await fetch("/api/sharing");
  state.value = res.ok ? ((await res.json()) as SharingState) : null;
}

/** The shared state, loaded once per page, and the switch. */
export function useSharing() {
  loading ??= load().catch(() => {
    state.value = null;
  });
  async function setOn(on: boolean): Promise<void> {
    const res = await fetch("/api/sharing", {
      method: "PUT",
      headers: { "content-type": "application/json", "x-requested-with": "XMLHttpRequest" },
      body: JSON.stringify({ on }),
    });
    if (res.ok) state.value = (await res.json()) as SharingState;
  }
  return { sharing: state, setOn };
}
