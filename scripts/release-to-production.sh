#!/usr/bin/env bash
set -euo pipefail

DRY_RUN=false
if [[ "${1:-}" == "--dry-run" ]]; then
  DRY_RUN=true
fi

echo "==> Verifying Git repository status..."
if [[ -n "$(git status --porcelain)" ]]; then
  echo "ERROR: Working tree has uncommitted changes. Commit or stash them first."
  exit 1
fi

for branch in main release; do
  if ! git show-ref --verify --quiet "refs/heads/${branch}"; then
    echo "ERROR: Required branch '${branch}' does not exist."
    exit 1
  fi
done

if git remote get-url origin >/dev/null 2>&1; then
  echo "==> Fetching remote branches..."
  git fetch origin main release || true
fi

AHEAD_COUNT=$(git rev-list --count release..main)
if [[ "${AHEAD_COUNT}" -eq 0 ]]; then
  echo "Nothing to release: 'release' is already up to date with 'main'."
  exit 0
fi

echo "==> ${AHEAD_COUNT} commit(s) ready to release from 'main' to 'release'."

if [[ "${DRY_RUN}" == "true" ]]; then
  echo "[DRY RUN] Would switch to 'release', merge 'main' (--no-ff), remove internal planning docs (docs/work-items, docs/modules), preserve README.md, prompts/, evidence/, and run production build/test validation."
  git diff --stat release..main
  exit 0
fi

echo "==> Switching to 'release' and merging 'main'..."
git checkout release
if ! git merge --no-ff main -m "chore(release): merge main into release"; then
  echo "ERROR: Merge conflict detected. Resolve conflicts manually before continuing."
  exit 1
fi

echo "==> Removing internal development-only Markdown files while preserving assessment deliverables..."
# Remove only internal planning files; explicitly preserve README.md, prompts/, evidence/, and FINAL_PROJECT_REPORT.md
rm -rf docs/work-items docs/modules docs/DEVELOPMENT_GUIDELINES.md docs/WORK_ITEM_INDEX.md
git add -A
if [[ -n "$(git status --porcelain)" ]]; then
  git commit -m "chore(release): exclude internal planning docs from production release


Co-authored-by: Antigravity <antigravity@users.noreply.github.com>"
fi

echo "==> Running production validation (typecheck, lint, build)..."
npm run typecheck
npm run lint
npm run build

FINAL_HASH=$(git rev-parse --short HEAD)
echo "==> Production release complete at commit ${FINAL_HASH}"
git diff --stat HEAD~1 HEAD || true
