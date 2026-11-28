# saf-dev-site volume

```
Usage: saf-dev-site volume [options] [command]

Copy dev data between host folders and the stack's named volumes. Stop the stack
first so SQLite files are consistent.

Options:
  -h, --help                       display help for command

Commands:
  import [options] <volume> <dir>  Copy a host folder's contents into a named
                                   volume (e.g. to move existing dev data into
                                   it).
  export <volume> <dir>            Copy a named volume's contents into a host
                                   folder (a snapshot to inspect, e.g. with
                                   sqlite3, or to keep as a backup).
  help [command]                   display help for command
```
