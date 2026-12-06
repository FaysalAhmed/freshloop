# AGENTS.md — FreshLoop Engineering & Agent Guide

This root guide gives high-level context and non-negotiable guardrails for coding agents working on **FreshLoop**. Domain-specific rules live in the scoped guides below.

---

## 1. Project Overview

**FreshLoop** is a **mobile-first, personalized grocery storefront** built with a **React + TypeScript** frontend (`frontend/`) and a planned **stateful Go backend API with relational database persistence** (`backend/`).

- **Core Shopper Journey:** Understand current promotions & suggestions -> Discover products (browse, search, filter, sort) -> Add in-stock items to basket -> Adjust quantities or remove items -> Complete checkout handoff with order confirmation.
- **Personalization Contexts:** Supports `new_customer`, `frequent_shopper`, and `student` via URL query parameter (`?audience=`) to load server-driven page configurations.

> **Current Repo State:** The static React + TypeScript storefront is active under [`frontend/`](./frontend/) with Podman Compose support in [`compose.yaml`](./compose.yaml); the Go backend (`go.mod`) has not been initialized yet.

---

## 2. Scoped Guides & Repository Index

| Document | Scope & Purpose |
| :--- | :--- |
| [`frontend/AGENTS.md`](./frontend/AGENTS.md) | Frontend architecture, SDUI, mobile-first UX, accessibility, CSP, and `npm` commands |
| [`doc/development/backend-guidelines.md`](./doc/development/backend-guidelines.md) | Planned Go `handler -> service -> repository` rules, invariants, seeding, and security |
| [`doc/development/testing-guide.md`](./doc/development/testing-guide.md) | Required test coverage matrix and verification commands across frontend, Compose, and Go |
| [`doc/development/git-worktree-workflow.md`](./doc/development/git-worktree-workflow.md) | In-repo `.worktrees/` workflow via [`scripts/worktree.ps1`](./scripts/worktree.ps1) |
| [`README.md`](./README.md) | Setup, Podman Compose usage, architecture overview, and trade-offs |
| [`compose.yaml`](./compose.yaml) | Podman-compatible Compose stack (`frontend` rootless Nginx + optional `dev` profile) |
| [`doc/README.md`](./doc/README.md) | Documentation directory index |
| [`doc/planning/project-brief.md`](./doc/planning/project-brief.md) | Approved project scope |
| [`doc/planning/prd.md`](./doc/planning/prd.md) | Functional requirements, acceptance criteria, and edge-case matrix |
| [`doc/planning/task-list.md`](./doc/planning/task-list.md) | Phased implementation task list tracking completed and remaining work |
| [`doc/architecture/adrs/0001-frontend-stack-and-static-data-layer.md`](./doc/architecture/adrs/0001-frontend-stack-and-static-data-layer.md) | ADR-0001: Frontend stack and static data layer |
| [`take-home-project.md`](./take-home-project.md) | Original source brief (**read-only; do not edit**) |

---

## 3. Git Workflow Summary

- Keep the primary workspace (`E:\Projects\freshloop`) on `main` as a clean integration base; perform feature, fix, docs, and chore work in linked worktrees under `.worktrees/<branch-slug>` using [`scripts/worktree.ps1`](./scripts/worktree.ps1) (see [`git-worktree-workflow.md`](./doc/development/git-worktree-workflow.md)).
- **GitHub issue workflow:** For every GitHub issue, create a dedicated linked worktree and branch from `main` via `.\scripts\worktree.ps1 new <type>/issue-<number>-<slug>` (e.g. `feat/issue-4-go-backend`) and perform all work inside `.worktrees/<branch-slug>`. Once verified, commit on that issue branch, push to `origin`, and open a Pull Request targeting `main` (linking `Closes #<number>` via `gh pr create --base main`).
- **Issue sync & prerequisite PRs:** Before starting any GitHub issue, update `main` from `origin/main` (`git fetch origin; git pull --ff-only origin main`). Check open PRs (`gh pr list --state open`) for any prerequisite issue that this issue depends on and whose PR is not yet merged; if one exists, fetch that prerequisite branch and merge it into the current issue branch before starting work.
- **Pull Request descriptions:** Every PR must include a clear, structured description containing a concise summary of changes, the linked issue (`Closes #<number>`), verification/test commands run and their results, and any notable trade-offs, UI/behavior notes, or follow-ups for the reviewer.
- **Branch naming:** `<type>/<scope>` or `<type>/issue-<number>-<slug>` (`feat/`, `fix/`, `docs/`, `chore/`), one branch per worktree.
- **Never commit `.worktrees/` or `.env*` files.**

---

## 4. Hard Constraints & Agent Maintenance Rules

- **No automatic merges (and no automatic commits outside issue PRs):** Never merge PRs or merge branches into `main` automatically—always leave PRs open for user review and merge. For ad-hoc edits not tied to a GitHub issue, leave changes uncommitted for review unless explicitly asked to commit; for GitHub issue worktrees, commit, push the issue branch, and open a PR against `main`.
- **Update documents after each chat:** At the end of every chat/task that changes code, behavior, UX, tooling, or decisions, update affected documentation (`README.md`, `AGENTS.md`, scoped guides, `doc/planning/task-list.md`, `doc/planning/prd.md`, and relevant ADRs under `doc/architecture/adrs/`) so docs stay in sync with the codebase.
- **Verify before finishing:** Run all relevant build, typecheck, lint, and test checks defined in [`testing-guide.md`](./doc/development/testing-guide.md).
- **Out of scope & hard limits:**
  - No real payment processing or full account authentication/OAuth.
  - No production cloud infrastructure setup.
  - No secrets, credentials, or private endpoints committed to the repository.
  - **Do not edit [`take-home-project.md`](./take-home-project.md)**.
