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
import { useFetchedObjectUrl } from "@saflib/vue/composables/useFetchedObjectUrl";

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

const { url: objectUrl, failed } = useFetchedObjectUrl(() => props.src);
</script>
