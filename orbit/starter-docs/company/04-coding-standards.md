# Coding standards

The rules we agree on so either of us can open the other's project and understand it. Keep this page short. Add a rule only after it would have saved us a problem.

## Git

### Branches

- `main` is always deployable. Nobody pushes to `main` directly.
- One branch per task, named after the task:

```
feature/<task-id>-short-name     → new work
fix/<task-id>-short-name         → bug fixes
```

Example: `feature/WEB-42-contact-form`

### Commits

Short and in English, starting with a type:

```
feat: add contact form
fix: correct menu on mobile
style: update footer colours
refactor: split header into components
docs: update README setup steps
chore: update dependencies
```

Commit small and often. One commit = one change you could explain in one sentence.

### Pull requests

- Every PR is **linked to an Orbit task**, so the task closes when the PR is merged.
- The PR description says **what** changed and **how to test it**. For visual changes, add a screenshot.
- Keep PRs small. Over ~400 changed lines, split it.

### Code review

- **The other person reviews every PR before it's merged.**
- Review within one working day.
- The reviewer checks:
  - Does it do what the task asks?
  - Does it work on mobile?
  - Anything that could break something else?
  - Would I understand this code in six months?
- Comments are about the code, not the person. Say "nit:" for small things that aren't blocking.

## Every repository has

- [ ] `README.md` with:
  - what the project is and for which client
  - how to run it locally (copy-paste commands)
  - how to deploy it
  - links to staging and production
- [ ] `.env.example` with every variable the project needs, **without real values**
- [ ] `.gitignore` that excludes `.env`, `node_modules`, build output and uploads
- [ ] A lock file (`package-lock.json`, `composer.lock`, etc.) committed

## Secrets

- **Never** commit passwords, API keys or `.env` files.
- Secrets live in [Bitwarden / 1Password], in a folder per client.
- If a secret is committed by mistake: **change it immediately**. Deleting the commit isn't enough.

## Code style

- Use the formatter and linter configured in the repo (e.g. Prettier, ESLint, PHP-CS-Fixer). Don't argue about formatting; let the tool decide.
- Names in **English**.
- Files and folders: `kebab-case` (e.g. `contact-form.js`), unless the framework expects something else.
- Delete unused code. Git remembers it.
- Comment **why**, not **what**.

## Front-end basics

- Mobile first.
- Images: correct size, compressed, WebP/AVIF, with `width`/`height` and `alt`.
- Lazy-load images below the fold.
- Semantic HTML: `<header>`, `<nav>`, `<main>`, `<button>` for buttons, `<a>` for links.
- Colour contrast meets WCAG AA.
- Everything works with the keyboard.

## Environments

| Environment | Purpose | Who sees it |
|---|---|---|
| Local | Development | Us |
| Staging | Client review and testing | Us + client |
| Production | The live site | Everyone |

- Staging must have `noindex` and preferably a password, so Google doesn't index it.
- Deploy to staging first, check it, then production.

## Dependencies

- Prefer fewer, well-known packages.
- Update dependencies monthly on maintenance sites, as a task in 🔧 Maintenance.
