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

Use short, descriptive `<type>/<scope>` branch names:

- `feat/<scope>` — New capabilities (e.g., `feat/storefront`, `feat/catalog`, `feat/basket`, `feat/checkout`)
- `fix/<scope>` — Bug fixes (e.g., `fix/basket-subtotal`, `fix/empty-state`)
- `docs/<scope>` — Documentation updates (e.g., `docs/architecture`, `docs/readme`)
- `chore/<scope>` — Tooling, config, and test infrastructure (e.g., `chore/vite-setup`)

---

## 4. Parallel Development & Lifecycle

1. **Create a worktree** for each independent task:
   ```powershell
   .\scripts\worktree.ps1 new feat/catalog
   Set-Location .\.worktrees\feat-catalog
   ```
2. **Install dependencies inside the worktree** (once `package.json` exists):
   ```powershell
   npm install
   ```
   If `.env.local` exists at the primary repository root, `worktree.ps1 new` copies it automatically into the new worktree.
3. **Commit work inside the linked worktree** on its feature branch while `main` in the root remains untouched.
4. **Integrate back into `main`** from the primary repository root:
   ```powershell
   Set-Location E:\Projects\freshloop
   git merge --no-ff feat/catalog
   ```
   *(Or rebase the feature branch onto `main` before merging, depending on your preferred history.)*
5. **Clean up** once merged:
   ```powershell
   .\scripts\worktree.ps1 remove feat/catalog -DeleteBranch
   ```

---

## 5. Guardrails & Gotchas

- **One branch, one worktree:** Git does not allow the same branch to be checked out in two worktrees at the same time.
- **Separate `node_modules/`:** Each worktree has its own working tree; once the React + TypeScript app is initialized, run `npm install` in each new worktree before running dev/test scripts there.
- **Always anchored at repo root:** `worktree.ps1` resolves the primary repository via `git rev-parse --git-common-dir`, so running it from inside a linked worktree still places new worktrees under `E:\Projects\freshloop\.worktrees\` rather than nesting them.
- **Protected branches:** `worktree.ps1 remove -DeleteBranch` refuses to delete `main` or `master` and refuses to remove paths outside `.worktrees/`.
- **Manual deletions:** If you ever delete a folder inside `.worktrees/` manually via Explorer or `Remove-Item`, run `.\scripts\worktree.ps1 prune` so Git releases the branch lock.
