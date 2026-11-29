[**@saflib/node-log-db**](../../index.md)

---

# Variable: logContextKinds

> `const` **logContextKinds**: readonly \[`"request"`, `"job"`, `"cron"`, `"process"`\]

What a line belongs to, so lines from one request, job delivery, cron tick
or process startup can be grouped. Lines outside all of those have none.
