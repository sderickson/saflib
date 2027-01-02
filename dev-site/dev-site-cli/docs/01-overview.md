# Overview

`saf-dev-site` prepares and runs a product's dev stacks (its `dev/` folder;
see the [README](../README.md) for the scripts to copy) and works with the
dev site's branch review: the narrative, the reviewer's questions, and
`review squash`, which rebuilds a branch as one commit per bundle. How the
review works is in the [dev-site docs](../../docs/01-overview.md).

- Commands and options: [CLI reference](./cli/saf-dev-site.md)
- Library exports (layout, compose invocation, env files): [reference](./ref/index.md)

## One dev site for all your products

With your repositories side by side in one folder, saflib among them, run
this from that folder:

```bash
npx --prefix saflib saf-dev-site run    # http://localhost:3098, until Ctrl-C
```

That stays in the foreground and shows what the site and the agents' runner
log, with errors in red and without every page load. To restart, press Ctrl-C and run it again. If an agent is at work or a
branch is landing or being deployed, it says so and waits for a second Ctrl-C. `up` starts the
same in the background, and `down` stops it.

`run` and `up` read `saf-products.json` there:

```json
{
  "products": [
    {
      "id": "shop",
      "name": "Shop",
      "repo": "shop",
      "api": "https://api.shop.example",
      "admin": "https://admin.shop.example",
      "op_ref": "op://Private/shop ops token/credential"
    }
  ]
}
```

`op_ref` is where 1Password keeps an ops token with `ops:exchange` (and
`ops:read`), made on the product's admin tokens page. `up` trades each for a
read-only one that lasts 8 hours and passes only those to the container, so
run it again to renew them. A product it can't sign in to is reported, and
doesn't stop the rest. Agents running in the dev site's container could read
these tokens, which is why they can't change anything.

The Ops page (`/ops`) has a row per product, worst first. Its cells open that
product's own admin pages for health, alerts, issues, dependencies, scans,
backups, logs and metrics, read through the dev site's server, which holds
the token and only passes on reads. Buttons that change something are left
out there; the product's admin is a link away. The last column says how far the
saflib on its repository's main branch is behind.

## Agent jobs

The dev site's Jobs page hands work on a repository to Claude agents. Its
sidebar says what each one is doing or needs from you: a reply, a review,
landing, deploying, or deleting when it's all done. Branches with review notes
that no agent job works on are there too, until they're landed and deployed,
so work in your own checkout is followed the same way. After that, "Clean up"
deletes the branch from your checkout, unless it's checked out. From the command line,
`saf-dev-site job` does the same, with the name of the repository's folder:

```bash
npx --prefix saflib saf-dev-site job start shop-2026 "Fix the open issue about timeouts"
npx --prefix saflib saf-dev-site job send shop-2026-1 "Add a test for that"
npx --prefix saflib saf-dev-site job delete shop-2026-1
```

Each job has its own container, with a clone of the repository on a new
branch, which it updates to the latest saflib before anything else. It reads
the ops APIs of that repository's products and reaches Claude and npm, all
through a gateway that holds the ops tokens. It has none of your folders and
no way to push; its commits are copied to its branch in your checkout after
each turn.

"Triage all products", under the New job form, starts an agent that reads every
product's ops data and every repository, works out which problems share a cause
and whether that's in saflib, and proposes a job for each repository. It can't
change anything. "Edit and start" on a proposal fills in the New job form.
Start and land saflib's first, since each job begins on the latest saflib. Its
repository is public, so the page warns when a message for it names a product.

Deleting a job stops it and takes it off the list. For a day, "Undo" at the
bottom of the sidebar (or `saf-dev-site job restore`) brings it back with its
work and conversation. The log says which job was deleted, and whether from the
dev site or the command line.

A job can also run a product, for you and its agent to look at together: pick
one when you start the job, or press "Run" once the agent is idle. It's the
repository's dev stack, set up as on the main branch, running the job's code
at the address and port your own would have, so stop yours first. It takes
about 2 GB more, starts with no data and none of the settings in your `.env`
files, and can't reach the internet. Its log is on the job's page, sign-in
codes included. The agent gets the same address, the log, and Playwright with
Chromium. The images have to be on your machine already: start the dev stack
yourself once if they aren't. The first run for a version of Playwright
downloads its Chromium.

A job's Review link opens its branch on the Review page, with the review
notes its agent wrote. Comment on them and answer their questions there, then
"Send my review to the agent". For this, the dev site has each product's git
directory, read-only, and none of the files that aren't in git.

"Land" on a branch's Review page is your approval of the commit it shows you; if
the branch has moved on, it shows you what's new first. It pushes it, opens its PR,
waits for CI, then makes the merge commit and pushes that, with your git and
`gh`. The merge has to be on top of the remote's main branch and bring in the
commit CI checked, or GitHub refuses the push. It works from a temporary
worktree, so whatever you have checked out stays as it is, and none of the
branch's code runs on your machine. The branch checked out in your folder can
land this way too. One that moves a submodule can't yet: use `npm run land`.

"Cancel" stops a landing after the step it's on, with nothing merged; one
that's already merging lands. Stopping the dev site cancels it too.

When a check fails in CI, landing prints the end of its output. An agent can't
see GitHub, so "Send this to the agent" on its job gives it that to fix.

If a check fails, re-run it on GitHub or fix it, then land again. Landing also
stops when no CI starts within five minutes, rather than take that for a pass.

Landing pushes over SSH, so your SSH key is what can change `main`. With the key
in 1Password, have its SSH agent ask "Every time" (Settings > Developer): then
each landing asks twice, to push the branch and, once CI has passed, to merge.
1Password doesn't say what for, and gives up in a minute, so landing first shows
what it's about to do and waits for your click (or Enter, with `npm run land`).
Refuse a request you didn't just start that way.

The rest needs only a GitHub token that can't push or merge, and `git` and `gh`
on your machine can do with the same one. Make a fine-grained token with "Pull
requests" read and write, and "Contents", "Actions" and "Commit statuses" read.
One covers a single owner's repositories, so make one for each owner: you, and
any organization. Save each in a file only you can read, for git's own `store`
helper (in zsh; paste the token when it asks):

```zsh
owner=your-org
mkdir -p ~/.config/git && read -rs "token?Token for $owner: " && printf 'protocol=https\nhost=github.com\nusername=x-access-token\npassword=%s\n\n' "$token" | git credential-store --file ~/.config/git/github-$owner store; unset token
```

Landing has `gh` use the token git has for the repository. Any program you run
could read these files, and the repositories with them, but not change a
repository. Your key only guards `main` once nothing else on your machine can
push: sign `gh` out of any token that can (`gh auth logout`, and revoke it on
GitHub). Revoking the GitHub CLI app there also deletes the SSH keys that were
added with `gh`, so add your key to your account again afterwards.

To be asked only when something is pushed, have git read over HTTPS, in
`~/.gitconfig`, with a `credential` section for each owner, spelled as it is in
the address of its repositories:

```ini
[url "https://github.com/"]
	insteadOf = git@github.com:
	insteadOf = ssh://git@github.com/
[url "git@github.com:"]
	pushInsteadOf = git@github.com:
	pushInsteadOf = ssh://git@github.com/
	pushInsteadOf = https://github.com/
[credential "https://github.com/your-org"]
	helper =
	helper = store --file ~/.config/git/github-your-org
```

### Deploying

"Deploy" is on the Ops page, for a product that's out of date with the main
branch, and deploys everything in its repository. It's also on a branch that
has landed, and, as "Deploy without landing", on a
branch's Review page, to try the commit it shows you in production first. A full-screen sheet asks
before it connects to production; it then compares each of the repository's
deploys with what's running, and a second sheet shows what would change and
waits for your yes. Nothing is deployed before that. Each yes uses your SSH key
once per server, straight away, however many steps follow, so a key that
1Password asks about every time is asked for twice in all with one server. A
connection that drops midway is made again when it's next needed, which asks
once more. What differs is then deployed
in order, the platform (`deploy/`) first; the rest is left alone.

"Cancel" works until production starts to change: the images are built, and the
server has pulled them, by then. A change that has started finishes, and the
deploys after it aren't started.

It warns you about work in production that this would take out, such as a
branch being tried out, and about database migrations, which going back to an
earlier version doesn't undo. Until such a branch lands, the products running
it say "Not on main" on the Ops page, rather than "Out of date".

It works from a checkout of its own: the main branch as it is on GitHub, or
the commit you reviewed. Your git-ignored files in each `remote-assets/`, and
the secrets that builds name, are copied into it, and nothing else that isn't
committed. It uses your SSH and container registry sign-ins, and this saflib's
`saf-deploy`. In each deploy package it does what the `full-deploy` script
says, when that's `saf-deploy release`, with or without a
`saf-deploy exec ./script` after it; any other needs a terminal. So does the
first deploy of a package that has never been deployed.

`npx --prefix saflib saf-dev-site deploy` does the same from a terminal, in
the repository's folder.

`run` or `up` starts the runner behind all this, on your machine;
Ctrl-C or `down` stops it and the agents. It needs a token from `claude setup-token`, saved in 1Password and
named in `saf-products.json` as `"claude_token_ref": "op://…"`.
