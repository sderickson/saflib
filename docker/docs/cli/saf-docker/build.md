# saf-docker build

```
Usage: saf-docker build [options] [builds...]

Build images whose inputs changed (and their upstream builds), skipping any
whose input-tagged image already exists locally or in --registry. Tags
in-<hash>, latest, and build.json tags.

Arguments:
  builds                 build refs (@pkg/builds/<name>) or package names;
                         default: all builds

Options:
  --dir <path>           also select every build under this directory
                         (repeatable) (default: [])
  --compose <file>       also select every build whose image this compose file
                         uses (repeatable) (default: [])
  --platform <platform>  native (default), amd64, arm64, or os/arch (default:
                         "native")
  --registry <registry>  registry prefix to look for (and push) images, e.g.
                         ghcr.io/org
  --push                 push images to --registry
  --force                rebuild even when an up-to-date image exists
  --dry-run              only report what would happen (same as `status`)
  --concurrency <n>      max concurrent docker builds (default: "4")
  --keep <n>             after building, keep this many input-tagged versions
                         per image and architecture (default: "2")
  --no-cleanup           don't remove older versions of the built images
  -h, --help             display help for command
```
