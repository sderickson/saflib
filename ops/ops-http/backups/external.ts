/** A backup the product makes some other way (a database dump, say), as it lists them. */
export interface ExternalBackup {
  /** A name to show, usually the file's. */
  name: string;
  createdAt: Date;
  sizeBytes: number | null;
  /** Where an admin can look at it, e.g. the file in a cloud console. */
  url: string | null;
}

/**
 * Backups the product makes outside the app, for the Backups page and the
 * Overview tile. Listing them is the check: the tile goes by the newest.
 */
export interface ExternalBackupsSource {
  /** What they are and where, e.g. "Nightly database dumps in Cloud Storage". */
  description: string;
  /** Those made since `since`, in any order. Cache it if listing is slow or costs. */
  list(since: Date): Promise<ExternalBackup[]>;
  /** Hours after which the newest is late (warn) and then missing (bad). Default 36 and 72. */
  lateAfterHours?: number;
  missingAfterHours?: number;
}
