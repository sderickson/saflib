# saf-dev-site

```
Usage: saf-dev-site [options] [command]

Prepare and run local dev-site docker compose stacks. Run from a product dev/
directory (e.g. my-product/dev).

Options:
  -h, --help                   display help for command

Commands:
  prepare [options]            Write dev-site.env and agent credential files for
                               docker compose (run from <product>/dev).
  sync-node-modules [options]  Refresh named node_modules volumes when
                               saf-docker install stages change (wraps
                               saf-docker sync-node-modules).
  compose [options]            Run docker compose for the dev stack (prepares
                               env files first unless --no-prepare).
  volume                       Copy dev data between host folders and the
                               stack's named volumes. Stop the stack first so
                               SQLite files are consistent.
  review                       Work with the dev site's branch review.
  up [options]                 Start one dev site for all your products, from
                               the folder their repositories are in: signs in to
                               each product's ops API (saf-products.json)
                               through 1Password, starts the agent job runner,
                               then serves http://localhost:3098. Run it again
                               to renew the sign-ins, which last 8 hours.
  down                         Stop the dev site that `up` started, and any
                               agents at work. Jobs, the site's data and your
                               sign-ins are kept.
  job                          Hand work to a Claude agent in its own container;
                               the dev site's Jobs page does the same. It gets a
                               clone of the repository on a new branch and can
                               read its products' ops APIs; it can't push, and
                               reaches nothing else but Claude and npm. Its
                               commits are copied to that branch in your
                               checkout after each turn.
  run [options]                Do what `up` does, then stay in the foreground,
                               showing what the site and the agent job runner
                               log: errors in red, and not every page load.
                               Ctrl-C does what `down` does; with an agent at
                               work or a branch landing, it takes a second one.
  help [command]               display help for command
```

## Subcommands

- [prepare](./saf-dev-site/prepare.md)
- [sync-node-modules](./saf-dev-site/sync-node-modules.md)
- [compose](./saf-dev-site/compose.md)
- [volume](./saf-dev-site/volume.md)
- [review](./saf-dev-site/review.md)
- [up](./saf-dev-site/up.md)
- [down](./saf-dev-site/down.md)
- [job](./saf-dev-site/job.md)
- [run](./saf-dev-site/run.md)
