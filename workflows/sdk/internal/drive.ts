/** The driver query's key; starting or stopping a drive writes its answer here. */
export const DRIVE_QUERY_KEY = ["workflows", "drive"] as const;

/** How often to check on the driver. Tests shorten these. */
export const drivePolling = {
  /** While a run is being driven. */
  activeMs: 1_000,
  /** Otherwise, often enough to notice a drive started from another tab. */
  idleMs: 5_000,
};
