# saf-docker prune

```
Usage: saf-docker prune [options]

Free disk space: untag older input-tagged versions of every build's images,
remove dangling images, and trim the build cache (kept warm, up to a size cap).

Options:
  --keep <n>          input-tagged versions to keep per image and architecture
                      (default: "2")
  --max-cache <size>  build cache size to trim down to (default: "20gb")
  -h, --help          display help for command
```
