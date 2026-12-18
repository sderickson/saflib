/** Load product-wide styles once from each SPA and VitePress theme entry
 *  (Vuetify + design system + utilities), and the product's fonts: served
 *  from its own origin (fontsource), since a Google Fonts stylesheet can't
 *  carry an integrity hash. */
import "vuetify/styles";
import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";
import "@fontsource/roboto/400-italic.css";
import "./styles/globals.scss";
import "./styles/vuetify-overrides.scss";
