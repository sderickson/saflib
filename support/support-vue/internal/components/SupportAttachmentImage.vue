<template>
  <v-img v-if="objectUrl" :src="objectUrl" :alt="alt" :width="width" :height="height" v-bind="$attrs" />
  <div v-else class="d-flex align-center justify-center bg-surface-variant rounded" :style="{ width: `${width}px`, height: `${height}px` }">
    <v-icon v-if="failed" icon="mdi-image-off-outline" />
    <v-progress-circular v-else indeterminate size="20" width="2" />
  </div>
</template>

<script setup lang="ts">
/**
 * An attachment image from the API. The API is another origin, which the
 * apps' CSP doesn't allow for `img-src`; fetch it with the session
 * (`connect-src` allows the API) and show it as a `blob:` URL, rather than
 * widening every product's CSP.
 */
import { onBeforeUnmount, ref, watch } from "vue";

defineOptions({ inheritAttrs: false });

const props = defineProps<{
  /** The download URL. */
  src: string;
  /** The filename, as alt text. */
  alt: string;
  /** Size in pixels, also of the placeholder while loading. */
  width: number;
  height: number;
}>();

const objectUrl = ref<string | null>(null);
const failed = ref(false);
let current = 0;

function setObjectUrl(url: string | null) {
  if (objectUrl.value) URL.revokeObjectURL(objectUrl.value);
  objectUrl.value = url;
}

watch(
  () => props.src,
  async (src) => {
    const request = ++current;
    failed.value = false;
    setObjectUrl(null);
    try {
      const res = await fetch(src, { credentials: "include" });
      if (!res.ok) throw new Error(`attachment: HTTP ${res.status}`);
      const blob = await res.blob();
      if (request === current) setObjectUrl(URL.createObjectURL(blob));
    } catch {
      if (request === current) failed.value = true;
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  current++;
  setObjectUrl(null);
});
</script>
