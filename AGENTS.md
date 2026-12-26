# TECHNICSAN project instructions

## Shared project memory

Read the shared `PROJECT-MEMORY.md` before taking on a task. Both worktrees use `.local/PROJECT-MEMORY.md` in the primary checkout. In PowerShell, resolve it from either worktree with `Join-Path (Split-Path -Parent (git rev-parse --path-format=absolute --git-common-dir)) '.local/PROJECT-MEMORY.md'`. Update that file when claiming a task, recording a decision or approval, and handing off work. Keep credentials and private documents out of it.

## Project ownership

Claude owns this project, including `main`, technical SEO, and the organic-search roadmap. The owner transferred it from Codex on 26 December 2026. Other agents need the owner’s instruction and an entry in the shared memory before changing anything here.

Make changes on `claude/technicsan` in `.local/worktrees/claude`, then fast-forward `main` once the checks pass. Get the owner’s approval before pushing.

The GitHub repository is public. Keep supplier research and photo-rights notes in `.local/private-notes/`. Never push a `refs/backup/` ref or use `git push --mirror`, because the backup history contains those notes.

## SEO rules

Review the SEO release runbook before changing public routes, localized content, canonical URLs, sitemaps, robots directives, redirects, or deployment. Apply the existing release gates and run the checks in [docs/SEO-RELEASE.md](docs/SEO-RELEASE.md).

English is the default. French is the first export-language release, with Spanish, Ukrainian, and Russian queued for reviewed rollout. Keep English URLs stable. Preserve retired Turkish records for redirect mapping. Record the owner’s approval before expanding search scope, and use confirmed business facts and reviewed translations.
