#!/usr/bin/env bash
# Build the site and publish dist/ to the gh-pages branch.
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build
npm run check
touch dist/.nojekyll && cp dist/index.html dist/404.html
tmp=$(mktemp -d)
git worktree add -f "$tmp" gh-pages 2>/dev/null || git worktree add --orphan -b gh-pages "$tmp"
find "$tmp" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -a dist/. "$tmp"/
git -C "$tmp" add -A
git -C "$tmp" commit -m "Publish site build" || echo "No changes"
git -C "$tmp" push origin gh-pages
git worktree remove --force "$tmp"
