/** What a deploy connects to, to see what it would change. */
export interface DeployComparison {
  commit: string;
  /** The servers, each of which the developer's SSH key is used for once. */
  servers: string[];
}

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
  /** The servers it changes, each of which the developer's SSH key is used for once more. */
  servers: string[];
  /** Deploy packages that have never been deployed, which this leaves out. */
  skipped: string[];
  /** What to know first. */
  warnings: string[];
}

/** What the deploy command tells the runner, over their IPC channel. */
export type DeployMessage =
  /** It waits for a yes to connect. */
  | { type: "compare"; comparison: DeployComparison }
  /** It waits for a yes to deploy. */
  | { type: "plan"; plan: DeployPlan }
  /** It was asked to stop, and did. */
  | { type: "cancelled" }
  /** `same`: other commits that the deployed one doesn't differ from, for what's deployed. */
  | { type: "deployed"; commit: string; same: string[] };

/** What the runner sends once the developer has said yes to what a deploy or a landing waits with. */
export const GO_AHEAD = "deploy";
