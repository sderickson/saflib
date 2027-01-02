/** Something a landing is about to need the developer's SSH key or 1Password for, which it waits for a yes to. */
export interface LandStep {
  /** `sign-in`: read the GitHub token from 1Password. `push`: put the branch on GitHub, for its pull request. `merge`: put it on the main branch. */
  action: "sign-in" | "push" | "merge";
  /** The repository on GitHub, as `owner/name`, or its address elsewhere. */
  repository: string;
  /** The branch that's pushed, or merged and then deleted. */
  branch: string;
  /** The main branch. */
  base: string;
  /** The branch's last commit. */
  commit: string;
  /** What the branch adds to `base`, newest first; none to sign in. */
  commits: { hash: string; subject: string }[];
  /** What passed in CI; none before a merge. */
  checks: string[];
  /** The address of the pull request; null before there is one. */
  pull_request: string | null;
}

/** What the land command tells the runner, over their IPC channel. The answer is `GO_AHEAD`. */
export interface LandMessage {
  type: "step";
  step: LandStep;
}
