/** What a deploy would do. */
export interface DeployPlan {
  commit: string;
  /** What differs from production, in the order it's deployed. */
  deploys: {
    /** The deploy package's folder. */
    dir: string;
    /** The images that changed, and `settings`. */
    changes: string[];
    /** The commit it was last deployed from. */
    from: string | null;
  }[];
  /** Deploy packages that have never been deployed, which this leaves out. */
  skipped: string[];
  /** What to know first. */
  warnings: string[];
}

/** What the deploy command tells the runner, over their IPC channel. */
export type DeployMessage =
  | { type: "plan"; plan: DeployPlan }
  /** It was asked to stop, and did. */
  | { type: "cancelled" }
  /** `same`: other commits that the deployed one doesn't differ from, for what's deployed. */
  | { type: "deployed"; commit: string; same: string[] };

/** What the runner sends once the developer has said yes to the plan, or to a landing's next step. */
export const GO_AHEAD = "deploy";
