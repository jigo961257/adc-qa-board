#!/usr/bin/env bash
# Prepare a clean copy of the app at one stage tag, with its OWN database, for a live demo.
#
#   scripts/demo-reset.sh s2-base            # copy goes to ../adc-qa-board-demo
#   scripts/demo-reset.sh s0-idea /tmp/demo  # or choose the folder
#
# Why a separate copy and database: if you check out an early tag in your normal folder, your
# database already has the later migrations, and Prisma will offer to reset it. Run this again
# to start the stage over from a clean state.
set -euo pipefail

TAG="${1:?usage: scripts/demo-reset.sh <tag> [folder]}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DIR="${2:-$ROOT/../adc-qa-board-demo}"
DB="adc_qa_board_demo"

git -C "$ROOT" rev-parse --verify --quiet "refs/tags/$TAG" >/dev/null || {
  echo "No such tag: $TAG. Tags: $(git -C "$ROOT" tag | tr '\n' ' ')" >&2
  exit 1
}

if [ -d "$DIR/.git" ]; then
  echo "Updating the demo copy at $DIR"
  git -C "$DIR" fetch --quiet "$ROOT" --tags --force
  git -C "$DIR" checkout --quiet --force "refs/tags/$TAG"
  git -C "$DIR" clean --quiet -fd -e node_modules -e .env -e .next
else
  echo "Creating the demo copy at $DIR"
  git clone --quiet "$ROOT" "$DIR"
  git -C "$DIR" checkout --quiet "refs/tags/$TAG"
fi

echo "Resetting database $DB"
dropdb --if-exists "$DB"
createdb "$DB"
printf 'DATABASE_URL="postgresql://%s@localhost:5432/%s"\n' "$(whoami)" "$DB" > "$DIR/.env"

cd "$DIR"
if [ -f package.json ]; then
  npm install --no-audit --no-fund --loglevel=error
  if [ -f prisma/schema.prisma ]; then
    npx prisma migrate deploy
    npx prisma generate
    npm run --silent db:seed || true
  fi
fi

echo
echo "Ready: $DIR at $TAG, database $DB."
echo "Next: cd \"$DIR\" && npm run dev"
