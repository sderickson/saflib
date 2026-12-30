# saf-dev-site job

```
Usage: saf-dev-site job [options] [command]

Hand work to a Claude agent in its own container; the dev site's Jobs page does
the same. It gets a clone of the repository on a new branch and can read its
products' ops APIs; it can't push, and reaches nothing else but Claude and npm.
Its commits are copied to that branch in your checkout after each turn.

Options:
  -h, --help                        display help for command

Commands:
  start [options] <repo> <message>  Start a job on a repository (its folder's
                                    name) and follow its first turn. It updates
                                    to the latest saflib first.
  send <job> <message>              Follow up on a job, and follow its turn. It
                                    remembers the conversation.
  list                              List jobs.
  stop <job>                        Stop a job, and the turn it's in, freeing
                                    its memory. Its work and conversation are
                                    kept.
  delete [options] <job>            Delete a job, its clone and its
                                    conversation. Its branch in your checkout
                                    stays.
  help [command]                    display help for command
```
