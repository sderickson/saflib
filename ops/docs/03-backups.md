# Backups

The app backs up its own SQLite databases (and Kratos's) to a bucket of
their own. The host's disk snapshots are the second layer.

## What happens on its own

- **Daily**: the product's `backups` cron job (03:00 UTC; like every cron
  job, it's off until an admin turns it on under Jobs → Schedules) runs
  `runOpsBackupsMaintenance`: today's backups, retention, read-back.
- **At each deploy** (first process of a new build) and **before
  migrations** (a snapshot taken right before pending migrations run): done
  once at startup, since these are events rather than a schedule.
- Each backup is a `VACUUM INTO` copy, checked (`integrity_check`, latest
  migration, per-table rows and created/updated ranges), compared with the
  previous backup, compressed (zstd), hashed (sha256) and uploaded. It's
  *suspicious* only when the database nearly vanished: it lost every row or
  table, or fell to 10% of the previous backup's rows or less (from 100 or
  more). Tables come and go and queues swing, so nothing finer is flagged.
  A database that empties itself on purpose (the audit log, rotated daily)
  is listed with `rotates: true`, which skips the size check.
- Weekly, the latest good backup of each database is downloaded and its hash
  compared (*read-back*).
- Backups older than the retention window (default 14 days) are deleted;
  the most recent good backup of each database is always kept.
- The Backups page shows a calendar (each day colored by each database's
  last backup that day); the Backups tile turns yellow or red when
  something's off; `GET /ops/backups` is the same for agents.
- **Acknowledging.** A failed or suspicious backup that's expected can be
  acknowledged, with a note: in its details on the Backups page, or
  `POST /ops/backups/{id}/ack` with an `ops:triage` token. An acknowledged
  suspicious backup counts as passed; an acknowledged failure stops counting.
  Until then a suspicious backup keeps the tile yellow, even after newer
  backups pass, since those compare with the shrunken copy.

## Backups made some other way

A product that backs up outside the app (a nightly database dump to a
bucket, say) can list them for the same page: pass `externalBackups` to
`createOpsRouter`, with a `description` and a `list(since)` that returns each
backup's name, time, size and a link to it. The Backups page then lists them
under "Kept elsewhere", and without the app's own `backups` the tile goes by
the newest: yellow after 36 hours, red after 72 (`lateAfterHours`,
`missingAfterHours`), and red when they can't be listed. Listing them is the
check, so a backup counts only once it's really there. The listing runs on
every page load and every tile refresh: cache it if it's slow or costs.

## Setting it up

- `BACKUPS_GCS_BUCKET`: the bucket (create it with soft delete on; the app
  writes, reads and deletes there). Or `BACKUPS_S3_BUCKET` for an S3-compatible
  bucket, such as a DigitalOcean Space, with `S3_ENDPOINT` and keys set (see
  `@saflib/vendors-s3`); the app creates the bucket when it can (turn on
  versioning for something like soft delete). Set either in
  `deploy/remote-assets/env.monolith`, the monolith's production-only settings,
  not `env.defaults`, which dev and prod-local also load. Without either,
  development uses a folder on the ops data volume, and production shows "Not
  set up".
- `KRATOS_SQLITE_PATH`: Kratos's SQLite file, mounted into the app container
  (read via WAL, so the app user needs write access to its `-shm` file).
- Retention: keep it well under whatever the product's terms promise about
  holding deleted data.

## Looking at or restoring a backup

The `backups` command in the product's ops package runs inside the app
image (where the bucket credentials and data volumes are):

```sh
node --experimental-strip-types ./bin/backups.ts list [--db main]
node --experimental-strip-types ./bin/backups.ts download <id> --to /tmp/main.sqlite   # verified copy; delete it after
node --experimental-strip-types ./bin/backups.ts restore <id> --yes
```

`restore` replaces the live file, so stop the app first (both colors) and
run it in a one-off container with the same volumes:

```sh
docker compose stop <app>-blue <app>-green
docker compose run --rm --no-deps <app>-blue node --experimental-strip-types ./bin/backups.ts restore <id> --yes
docker compose start <app>-blue
```

It downloads the backup, checks its hash and integrity, checkpoints the
current file, moves it aside as `<file>.replaced-<time>` (deleted after a
week) and puts the backup in its place. Kratos's own migrations (run by
`kratos-migrate`) aren't preceded by a snapshot; the deploy backup covers
them.
