[**@saflib/errors-db**](../../index.md)

---

# Variable: issueStatuses

> `const` **issueStatuses**: readonly \[`"open"`, `"resolved"`, `"ignored"`, `"regressed"`\]

`open` and `regressed` need attention. A new occurrence of a `resolved`
issue makes it `regressed`; an `ignored` issue reopens when `ignored_until`
has passed (or stays ignored forever when it's null).
