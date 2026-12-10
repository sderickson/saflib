import {
  mdiArrowLeft,
  mdiCheckCircleOutline,
  mdiCogOutline,
  mdiFilePdfBox,
  mdiImageOffOutline,
  mdiNoteTextOutline,
  mdiPaperclip,
  mdiPencilOutline,
  mdiRestore,
  mdiSend,
} from "@mdi/js";

/**
 * MDI SVG paths this library's pages and components use. SPAs merge this map
 * into their Vuetify SVG icon set.
 */
export const supportVueMdiIconPaths: Record<string, string> = {
  "mdi-arrow-left": mdiArrowLeft,
  "mdi-check-circle-outline": mdiCheckCircleOutline,
  "mdi-cog-outline": mdiCogOutline,
  "mdi-restore": mdiRestore,
  "mdi-send": mdiSend,
  "mdi-file-pdf-box": mdiFilePdfBox,
  "mdi-image-off-outline": mdiImageOffOutline,
  "mdi-note-text-outline": mdiNoteTextOutline,
  "mdi-pencil-outline": mdiPencilOutline,
  "mdi-paperclip": mdiPaperclip,
};
