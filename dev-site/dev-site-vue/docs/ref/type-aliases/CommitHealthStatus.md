[**@saflib/dev-site-vue**](../index.md)

---

# Type Alias: CommitHealthStatus

> **CommitHealthStatus** = `"healthy"` \| `"thin"` \| `"untested"` \| `"empty"`

Timeline health chip for a commit snapshot.

**Review note (phase 6):** this is a deliberate first-cut heuristic, not a
settled product rule. Threshold: `test_lines / source_lines >= 0.2` → healthy.
Below that but with some tests → thin. Source with zero test lines → untested.
Empty / no source → empty. Adjust here (and mirror in CLI messaging later) if
the bar should be package-aware or based on test-case count instead of LOC.
