#!/bin/sh
# Clones a checkout and its submodules into a job's volume, as root so it can
# read the mounts, and hands the result to the agent's user. See setupArgs.
set -eu
git config --global --add safe.directory '*'
git config --global protocol.file.allow always

# clone <from> <to>: a full copy, with nothing pointing back at the host.
clone() {
  git clone --quiet --no-hardlinks --no-checkout "$1" "$2"
  git -C "$2" remote remove origin
}

clone "$JOB_REPO" /work/repo
cd /work/repo
git checkout --quiet -b "$JOB_BRANCH" "$JOB_BASE"

# What `verify` compares with, by whichever name the repository has for it.
for main in main master; do git branch --quiet --force "$main" "$JOB_BASE"; done

git ls-files --stage | awk '$1 == "160000" { print $2, $4 }' | while read -r commit sub; do
  if [ ! -e "$JOB_REPO/$sub/.git" ]; then
    echo "setup: $sub isn't checked out on the host; leaving it empty" >&2
    continue
  fi
  rm -rf "$sub"
  clone "$JOB_REPO/$sub" "$sub"
  git -C "$sub" checkout --quiet -B "$JOB_BRANCH" "$commit"
  git -C "$sub" branch --quiet --force main "$commit"
done

git config user.name "Claude (agent job)"
git config user.email "noreply@anthropic.com"

mkdir -p /work/claude
chown -R node:node /work
# The image is a production one, where npm leaves out what tests need.
if [ -f package-lock.json ]; then
  su node -c "cd /work/repo && npm ci --include=dev --no-audit --no-fund"
fi
