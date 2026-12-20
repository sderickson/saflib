# saf-docker os-patch

```
Usage: saf-docker os-patch [options]

Pick up the OS's security fixes now instead of next week: stamps .saf-os-patch
at the monorepo root, so the next build of each image declaring ARG
SAF_OS_PATCH_WEEK reruns its apt-get/apk upgrade layer. Commit the file.

Options:
  -h, --help  display help for command
```
