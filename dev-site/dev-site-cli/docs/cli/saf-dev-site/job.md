# saf-dev-site job

```
Usage: saf-dev-site job [options] [command]

Hand work on a product to a Claude agent in its own container. It gets a clone
of the repository on a new branch and can read that product's ops API; it can't
push, and reaches nothing else but Claude and npm. Run from the folder with
saf-products.json.

Options:
  -h, --help                           display help for command

Commands:
  start [options] <product> <message>  Start a job on a product (its id in the
                                       products file, or "saflib") and send its
                                       first message.
  send [options] <job> <message>       Follow up on a job, starting it again if
                                       it's stopped. It remembers the
                                       conversation.
  list                                 List jobs.
  fetch <job>                          Copy a job's branch into your checkout,
                                       without checking it out.
  stop <job>                           Stop a job's containers, freeing their
                                       memory. Its work and conversation are
                                       kept.
  delete [options] <job>               Delete a job, its clone and its
                                       conversation.
  help [command]                       display help for command
```
