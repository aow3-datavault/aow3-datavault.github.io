# Lore Content Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the three approved bilingual lore articles, restore confirmed local illustrations, and audit RU/EN coverage.

**Architecture:** Keep `data/published-content.json` as the content catalog and use tracked site-relative illustration paths. Keep the existing renderer and Worker unchanged; verify the branch catalog locally and distinguish it from the live Worker store.

**Tech Stack:** Static GitHub Pages, JSON, Markdown, Node.js test runner.

**Spec:** Approved change list in the session: Wilson and Chasen in character dossiers, Excalibur/Raptor in world history; recover external article images; verify RU/EN parity.

## Global Constraints

- Use the existing checkout on `lore-content-refresh`, with no new worktree. Preserve unrelated untracked files. No push or deploy.
- Add only the three approved topics; use their official RU Telegram and EN Facebook texts. Add the approved existing English counterparts for `lore-ru-raul-cortes` and `military-academies` in the same branch.
- Restore only confirmed images; don't substitute an uncertain asset. Store shared images once and use the same path wherever applicable.

## Review Focus

- A category or date mismatch must be visible in the parity audit, not hidden by equal totals.
- A similarly named but different illustration must remain unresolved until checked.
- A shared URL must resolve to one tracked image across affected RU/EN articles.
- Previewing a local branch must not silently validate the production dataset instead.

### Task 1: Add six catalog entries and audit language pairing

**Files:** `data/published-content.json`; `tests/lore-refresh.test.mjs`.

- [ ] Add and run failing assertions for the paired IDs `alex-wilson`, `anna-chasen`, `excalibur-raptor` and their `-en` versions, expected categories and original publication dates.
- [ ] Populate the six entries with the official texts, stripping only social calls to action that aren't part of the article. Preserve original names, dates, and in-world wording.
- [ ] Audit every RU/EN pair by ID, category and date; report pre-existing missing counterparts separately. Re-run the focused checks.

### Task 2: Restore verified article illustrations

**Files:** `data/published-content.json`; `source materials/images/lore/world-history/`; `tests/lore-refresh.test.mjs`.

- [ ] Add a failing test that the URLs with confirmed matches are local, resolve to files, and use the same targets across localizations.
- [ ] Compare the source chapter/context and external response where available to select between name candidates; copy verified assets and replace only those inline Markdown URLs in both languages.
- [ ] Run `node --test` and `git diff --check`. Preview the affected articles using the branch JSON and check that image requests resolve. Inspect Worker source and read live catalog separately to confirm the branch content stays local and that the production Worker reads the default branch with a short cache.
