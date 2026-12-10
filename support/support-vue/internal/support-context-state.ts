/** A JSON object of context values. */
export type SupportContextValues = Record<string, unknown>;

/** App-wide support settings, as `configureSupport` takes them. */
export interface SupportOptions {
  /** Shown as `app_version` in the defaults, e.g. a build id or release tag. */
  appVersion?: string;
  /** Extra values the product attaches to every ticket, collected when the dialog opens. */
  collectContext?: () => SupportContextValues;
}

/** The app-wide options and the mounted pages' getters, shared by the composables and the dialog. */
export const supportContextState: {
  options: SupportOptions;
  pageProviders: Set<() => SupportContextValues>;
} = { options: {}, pageProviders: new Set() };
