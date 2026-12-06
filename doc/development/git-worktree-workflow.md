# Git Worktree Workflow

This repository uses an **in-repo `.worktrees/`** layout so multiple feature branches (or parallel coding agents) can be worked on simultaneously without stashing or switching branches in the primary workspace.

---

## 1. Repository Layout

- **Primary worktree (`E:\Projects\freshloop`)**: Stays on `main` as a clean integration base.
- **Linked worktrees (`.worktrees/<branch-slug>`)**: Isolated working directories created on demand and ignored by Git via [`.gitignore`](../../.gitignore).

Example directory layout when working on two features in parallel:

```text
E:\Projects\freshloop\                  # main
E:\Projects\freshloop\.worktrees\
  ├── feat-storefront\                  # feat/storefront
  └── feat-basket\                      # feat/basket
```

Slashes in branch names are converted to hyphens for folder names (for example, `feat/storefront` -> `.worktrees/feat-storefront`).

---

## 2. Quick Start

Run commands from the repository root (or any linked worktree) using [`scripts/worktree.ps1`](../../scripts/worktree.ps1):

```powershell
# Create a new worktree and branch from main
.\scripts\worktree.ps1 new feat/storefront

# Create a new worktree from a specific base branch or commit
.\scripts\worktree.ps1 new fix/basket-total main

# List all active worktrees
.\scripts\worktree.ps1 list

# Remove a worktree after merging (also deletes the local branch)
.\scripts\worktree.ps1 remove feat/storefront -DeleteBranch

# Force-remove a worktree with uncommitted changes and force-delete its branch
.\scripts\worktree.ps1 remove feat/storefront -Force -DeleteBranch

# Clean up stale worktree metadata if a directory was deleted manually
.\scripts\worktree.ps1 prune
```

> **Windows ExecutionPolicy note:** If your PowerShell session blocks local `.ps1` scripts, invoke the helper with:
>
> ```powershell
> powershell -ExecutionPolicy Bypass -File .\scripts\worktree.ps1 list
> ```

### Equivalent Raw `git worktree` Commands

If you prefer calling Git directly from the primary repository root:

```powershell
# Create a worktree with a new branch from main
git worktree add -b feat/storefront .worktrees/feat-storefront main

# Attach a worktree to an existing local branch
git worktree add .worktrees/feat-storefront feat/storefront

# List active worktrees
git worktree list

# Remove a worktree and delete its branch
git worktree remove .worktrees/feat-storefront
git branch -d feat/storefront

# Prune stale metadata
git worktree prune -v
```

---

## 3. Branch Naming Conventions

Use short, descriptive `<type>/<scope>` or `<type>/issue-<number>-<slug>` branch names (linking GitHub issues with `issue-<number>`):

- `feat/<scope>` — New capabilities (e.g., `feat/storefront`, `feat/issue-4-go-backend`)
- `fix/<scope>` — Bug fixes (e.g., `fix/basket-subtotal`, `fix/issue-1-a11y-audit`)
- `docs/<scope>` — Documentation updates (e.g., `docs/architecture`, `docs/issue-3-adr-0002`)
- `chore/<scope>` — Tooling, config, and test infrastructure (e.g., `chore/vite-setup`, `chore/issue-2-podman`)

---

## 4. Parallel Development & Lifecycle

0. **Sync `main` and check prerequisite open PRs** before starting a GitHub issue:
   ```powershell
   git fetch origin
   git pull --ff-only origin main
   gh pr list --state open
   ```
   If the new issue depends on an earlier issue whose PR is not yet merged into `main`, create the worktree from `main`, fetch that prerequisite branch, and merge it into your new issue branch (`git merge origin/<prereq-branch>`) before starting implementation.
1. **Create a worktree** for each independent task:
   ```powershell
   .\scripts\worktree.ps1 new feat/issue-4-go-backend
   Set-Location .\.worktrees\feat-issue-4-go-backend
   ```
2. **Install dependencies inside the worktree** (once `package.json` exists):
   ```powershell
   npm install
   ```
   If `.env.local` exists at the primary repository root, `worktree.ps1 new` copies it automatically into the new worktree.
3. **Commit work inside the linked worktree** on its issue/feature branch while `main` in the root remains untouched.
4. **Push and open a Pull Request against `main`** from inside the worktree once all checks pass, including a structured description (summary of changes, verification commands & results, trade-offs/notes, and `Closes #<number>`):
   ```powershell
   git push -u origin feat/issue-4-go-backend
   @'
   ## Summary
   - Concise overview of changes

   ## Verification
   - Command(s) run and observed results

   ## Notes / Trade-offs
   - Any notable decisions or follow-ups

   Closes #4
   '@ | gh pr create --base main --title "feat(backend): scaffold Go service and migrations" --body-file -
   ```
   Leave the PR open for user review and merge on GitHub (do not auto-merge into `main`).
5. **Clean up** after the PR is merged into `main`:
   ```powershell
   Set-Location E:\Projects\freshloop
   git pull origin main
   .\scripts\worktree.ps1 remove feat/issue-4-go-backend -DeleteBranch
   ```

---

## 5. Guardrails & Gotchas

- **One branch, one worktree:** Git does not allow the same branch to be checked out in two worktrees at the same time.
- **Separate `node_modules/`:** Each worktree has its own working tree; once the React + TypeScript app is initialized, run `npm install` in each new worktree before running dev/test scripts there.
- **Always anchored at repo root:** `worktree.ps1` resolves the primary repository via `git rev-parse --git-common-dir`, so running it from inside a linked worktree still places new worktrees under `E:\Projects\freshloop\.worktrees\` rather than nesting them.
- **Protected branches:** `worktree.ps1 remove -DeleteBranch` refuses to delete `main` or `master` and refuses to remove paths outside `.worktrees/`.
- **Manual deletions:** If you ever delete a folder inside `.worktrees/` manually via Explorer or `Remove-Item`, run `.\scripts\worktree.ps1 prune` so Git releases the branch lock.
