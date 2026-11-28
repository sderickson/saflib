import { mdiPause, mdiPlay } from "@mdi/js";

/**
 * MDI SVG paths used by `@saflib/cron-vue` pages. Host clients merge this map
 * into their Vuetify SVG iconset.
 */
export const cronVueMdiIconPaths: Record<string, string> = {
  "mdi-pause": mdiPause,
  "mdi-play": mdiPlay,
};
