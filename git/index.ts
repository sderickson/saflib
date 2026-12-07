export { GitCommandError } from "./errors.ts";
export { log } from "./log.ts";
export { listTree } from "./list-tree.ts";
export { readBlob, readBlobs } from "./read-blob.ts";
export { listRefs } from "./list-refs.ts";
export { isAncestor } from "./is-ancestor.ts";
export { mergeBase } from "./merge-base.ts";
export { listRenames } from "./list-renames.ts";
export { diffNumstat, parseNumstatZ } from "./diff-numstat.ts";
export { logPatch } from "./log-patch.ts";
export { diffRefs, DEFAULT_MAX_DIFF_BYTES } from "./diff-refs.ts";
export { resolveRef } from "./resolve-ref.ts";
export { currentBranch } from "./current-branch.ts";
export { writeBlob } from "./write-blob.ts";
export { commitTree } from "./commit-tree.ts";
export {
  openScratchIndex,
  setIndexEntry,
  writeScratchTree,
  closeScratchIndex,
} from "./scratch-tree.ts";
export { listIgnored } from "./list-ignored.ts";
export { listWorkingTreeFiles } from "./list-working-tree-files.ts";
export {
  treeHash,
  objectHashesAt,
  workingTreeHashes,
  repoRootFor,
} from "./tree-hash.ts";
export {
  changedFiles,
  parseNameStatus,
  addedLines,
  parseAddedLines,
  workingTreeFingerprint,
  isClean,
  snapshotWorkingTree,
} from "./working-tree-changes.ts";
export { listSubmodules, superprojectRoot, gitDir } from "./submodules.ts";
export { addNote, readNote } from "./notes.ts";
export type { ChangedFile } from "./working-tree-changes.ts";
export type { GitRef } from "./list-refs.ts";
export type { GitNumstat } from "./diff-numstat.ts";
export type { WorkingTreeHashes } from "./tree-hash.ts";
export type { GitCommit, GitTreeEntry, LogOptions } from "./types.ts";
export type { ScratchIndex } from "./scratch-tree.ts";