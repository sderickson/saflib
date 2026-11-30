[**@saflib/docker**](../../index.md)

---

# Variable: OS\_PATCH\_ARG

> `const` **OS\_PATCH\_ARG**: `"SAF_OS_PATCH_WEEK"` = `"SAF_OS_PATCH_WEEK"`

A build arg a Dockerfile declares (`ARG SAF_OS_PATCH_WEEK`) above its
`apt-get upgrade` layer to get the OS's security fixes weekly. saf-docker
passes the current ISO week and counts it as an input, so that layer's cache
and the image go stale after a week instead of never.
