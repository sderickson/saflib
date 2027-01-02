# Agent jobs (plan)

Status: **started** (2026-12-29). Phase 1 is done.
Phase 2 has the Jobs page: starting jobs, live conversations, replies, stop,
delete, each job's memory. Of phase 3, any repository's job branches can be
reviewed, the review sent to the agent, and the branch landed. The Jobs page
shows where each branch is and what it needs, and deploys it (phases 5 and 6). Left in phase 2: `ops:ack`, stopping idle jobs by
itself, and starting a job from an ops item.

## Goal

From the dev site, hand work on any product to a Claude agent running in its
own container, talk to it while it works, review what it did, preview it, and
land it. One agent per repository, each on one branch with several changes.
saflib's agent goes first when a problem is shared; the products' agents pick
its work up.

## Pieces

- **Job**: a repository, a branch, the ops items it's for, a conversation and
  a container. The runner keeps it on the host; the container is disposable.
- **Runner**: a process on the host, started by `saf-dev-site up` and stopped
  by `down`. It listens on loopback, wants a secret only the dev site's
  container and the command line get, and does what's asked from a fixed list: start or stop a job, copy its branch out, start or stop a
  preview, report memory, renew a sign-in. It never runs a command it was
  sent. The dev site doesn't get Docker's socket, which amounts to control of
  the host.
- **Job container**: Claude Code as a non-root user, with a clone of the
  repository (and submodules) on a named volume. No GitHub access, no ops
  token, no host folders, no Docker socket.
- **Gateway**: the only thing a job container can reach. The job network is
  `internal`, so there's no other way out, and the agent can't change that
  from inside. It passes HTTPS through to an allowlist (Anthropic's API, the
  npm registry) and serves the job's own API.
- **Job API**, by a key made for the job: the ops reads of the repository's products,
  acknowledging, proposing changes to apply after deploy, and the review
  narrative, questions and comments of the job's branch. Nothing else on the
  dev site, and no other repository's product.

## Untrusted text

Logs, errors and tickets can hold text from strangers, written to look like
instructions. No single measure stops that, so:

- Prompts carry item ids, never their text. The agent looks items up, so the
  text arrives as a tool result, which Claude is trained to treat as
  information, under the ops API's `untrusted` key.
- The job's standing instructions say what `untrusted` means.
- A support ticket reaches an agent only when a person attached it.
- If it's fooled anyway, it can change one clone, acknowledge items on one
  product, and reach only the allowlist. A person reviews before anything
  lands.

## Token scopes

`ops:triage` covers acknowledging and resolving. Add `ops:ack` for
acknowledging alone, which `ops:triage` keeps including, so existing tokens
work. The gateway uses `ops:read` and `ops:ack` sessions; the dev site gets
`ops:triage` only for applying reviewed changes.

## Changes after deploy

A bundle in the narrative can list ops changes ("resolve issue X"). They're
approved with the bundle and wait until the product's deployed commit
contains the landed one (for saflib, until the product's saflib pointer
does). With no valid sign-in they wait for the next one. An issue that comes
back is already marked regressed by the ops API.

## Claude's sign-in

A token from `claude setup-token`, kept in 1Password, rather than a copy of
the host's login: copies refresh separately and sign each other out. It
can't be used with Remote Control, so conversations are in the dev site.

## Memory

A page shows memory by product and job. The runner stops its own idle jobs
and previews (the volume and conversation stay, so a follow-up starts them
again) and deletes a job once its commits are on the base branch. It never
stops containers it didn't start.

## Preview

A product's dev stack run from the job's clone, shared by the agent and the
developer, in place of that product's usual stack. The stack's setup comes
from the main branch and only the app's code from the agent, it gets none of
the developer's secrets, and its data starts empty or seeded. Each repository's
stack has its own port and names, so different ones run side by side. The
agent sees the product with a headless browser in its own network; the dev
site itself stays out of its reach. Built, except for:

- Screenshots in the review notes.
- The browser's image is only rebuilt for a new Playwright, so it can fall
  behind the dev site's image that it starts from.
- Changes to the dev stack's own files, and to dependencies, don't show until
  they're on the main branch, or the job installs them.

## Deploy

A Deploy button, separate from Land, so a reviewed branch can be tried in
production before it's merged.

- **What can be deployed:** the main branch, or a branch at the commit its
  Review page showed. Deployed code runs with production's data and secrets, so it
  needs at least the review that landing does.
- **How:** the runner checks that commit out in a temporary worktree, with its
  submodules, and compares each of the product's deploys with production. It
  shows what differs and waits for a yes, then runs `saf-deploy release` for
  those, the platform first. The tool comes from the runner's own saflib, not
  the branch. The git-ignored secrets in `remote-assets/` are brought along,
  and it stops if one is missing. Nothing uncommitted is deployed.
- **Nothing to deploy:** a branch that only changes docs or tests doesn't
  change production, which goes on saying it runs the commit before. The runner
  remembers the two are the same, so the branch counts as deployed.
- **An unlanded branch in production is shown everywhere** that product is,
  until it lands or main is deployed over it. Deploying something that lacks
  commits production has asks first: that would take them out.
- **Migrations don't roll back.** A branch that has one says so before it's
  deployed. Rolling back brings back the previous images only, and only for
  blue-green services.
- One deploy per repository at a time, and not while it's landing. It can be
  cancelled until production starts to change, which is when the new settings
  are uploaded: containers that are running see those files. Closing the page
  doesn't affect it.

## The Jobs page

A sidebar with every job, and on each a bar that says what it needs (reply,
review, land, deploy, delete) or what's happening (setting up, working, landing
and at which step, deploying). Opening one shows its conversation.
Whether it's deployed comes from what production says it runs
(`/ops/deploys`), not from a button having been pressed, so deploys from a
terminal count too. Failures stay until they're dealt with.

## Phases

1. Gateway, job container and runner core, driven by `saf-dev-site job`
   from the command line: start, follow up, stop, copy the branch out.
2. Jobs in the dev site: start from the ops table, live conversation, memory
   page. `ops:ack`.
3. Review for any repository's job branches; ops changes after deploy.
4. Preview, starting with a port for each repository. The template has its own
   (8100, `PUBLIC_HTTP_PORT` in `dev/env.dev`), and `product/init` gives a new
   repo the next one its neighbours don't use. Running a stack from a job's
   clone is done. Left: each product's repo getting its port as it takes this
   saflib.
5. Where each branch is, on the Jobs page. Done.
6. Deploy. Done. Not deployed anything for real yet.

## Work outside containers

Branches with review notes and no job, such as an agent's in the developer's
own checkout, are on the Jobs page beside the jobs. Next, "Continue in a
container": a job that takes up an existing branch, given its commits, review
notes and a handover note, not the conversation. Until then a job always
starts a branch of its own.

## To do

- Landing from the dev site leaves testing to CI, so every repository's CI has
  to run typecheck and unit tests on PRs. As of 2026-12-30 one product's unit
  tests are switched off there. Turn them on, and have the Land button refuse
  a PR that had no unit tests: today any passing check is enough.
- Landing can take its GitHub token from 1Password. Once that's in use, sign
  the host's own `gh` out, so nothing else on the machine can merge.
- With a remote dev site: a passkey, checked by the server against the exact
  commit being landed.
- On the Review page, always put first the files that end up running with the
  developer's access or in production: the runner, landing, install scripts,
  CI and deploy.

- When CI hasn't started a few minutes after landing begins, run the checks in
  a container and merge if they pass.

## Open questions

- How long idle is before a job's container stops (start with 30 minutes).

## Decisions

- 2026-12-30: a triage job reads every product's ops data and code, and only
  proposes jobs; the developer starts each. saflib's agent isn't given the
  products' ops data itself, because its repository is public: it gets a
  message the developer has read, and the page points out products it names.
- 2026-12-30: a job is for a repository, not a product, and reads the ops data
  of all the products in it. The Jobs page starts one agent at a time; starting
  several at once can come later.
- 2026-12-30: whether a branch landed is read from git: a commit on the
  remote's main branch with exactly the branch's files. That survives a
  restart and holds for a PR merged by hand.
- 2026-12-30: a port per repository, not per product: a repository's products
  share one Caddy and sign-in. Each also has its own name, because browsers
  share cookies between ports.
- 2026-12-29: one agent per repository, not per problem.
- 2026-12-29: agents acknowledge; resolving waits for review and deploy.
- 2026-12-29: the runner listens and the dev site asks it, rather than the
  runner connecting out: simpler, and Docker Desktop passes loopback through.
- 2026-12-29: a gateway per job, so the job needs no key of its own.
- 2026-12-29: Opus 5.6 unless the job says otherwise. Branches start at the
  main branch unless told to use what's checked out.
- 2026-12-29: the dev site gets each product's git directory, read-only, not
  its checkout, which holds local secrets. `repo=@<product>` reviews it.
- 2026-12-29: agents write review notes to a file and the runner publishes
  them, so the agent needs no access to the dev site.
- 2026-12-29: the runner lands reviewed branches from a temporary worktree and
  leaves testing to CI, so an agent's code never runs on the host and nothing
  has to be installed. Landing changes made in a submodule still takes
  `npm run land`; moving one forward along its main branch doesn't.
- 2026-12-30: no Touch ID on the Land button. Whatever runs as the developer
  can go around the page or change what it trusts, so the lock belongs on the
  credential now, and on a server agents can't change later.
- 2027-01-01: no Approve button, and no sign-in for the dev site. Pressing Land
  or Deploy approves the commit the page shows, and each use of the SSH key
  needs the developer. Look at a sign-in again if the site runs anywhere but the
  developer's own machine.
- 2026-12-30: every new job gets saflib's main branch, and updating to it is
  the agent's first task, since that can mean a merge and changes in the
  product. A job that's under way doesn't get a newer one.
- 2026-12-29: `saf-typecheck` checks in batches of 25 projects. A cold
  product typecheck fits in 2 GB, where one process was killed at 3 GB.
  Products use it by setting their `typecheck` script to it.
- 2026-12-29: when Docker runs out of memory, agents are killed first. Five
  jobs installing at once peaked 2.4 GB above the rest.

## Snags in the workflows

- `sdk/add-mutation` can't add to a package whose fakes aren't laid out as the
  template's are.
- `openapi/route` can't finish on its own: verify wants a handler for every
  route. One workflow for a route with its handler and request would fix it.
