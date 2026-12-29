#!/usr/bin/env bash
# Packs what npm would publish and puts it on the branch `kit`: bash tools/push-kit.sh <empty folder> [branch]
set -euo pipefail
to="$1"; branch="${2:-kit}"; mkdir -p "$to"; if [ -n "$(ls -A "$to")" ]; then echo "$to is not empty" >&2; exit 1; fi
tar -xzf "$(npm pack --silent --pack-destination "$to" | sed "s|^|$to/|")" -C "$to"
export GIT_INDEX_FILE="$to/index" GIT_AUTHOR_NAME="On Purpose" GIT_AUTHOR_EMAIL="noreply@github.com" GIT_COMMITTER_NAME="On Purpose" GIT_COMMITTER_EMAIL="noreply@github.com"
git --work-tree="$to/package" add -A -f .
made=$(git commit-tree "$(git write-tree)" -m "The kit, made from $(git rev-parse --short HEAD) [skip ci]")
git push -q -f origin "$made:refs/heads/$branch"; echo "$branch is $made"
