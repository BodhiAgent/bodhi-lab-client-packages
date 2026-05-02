# Bodhi Lab — client packages

This repository holds the **publishable browser/client npm packages** for Bodhi hosted embed APIs. It is split from the main **Bodhi realtime agent framework** monorepo so framework and service installs stay lean.

## Packages

| Directory | npm name | Role |
|-----------|----------|------|
| `packages/sdk-core` | `@bodhi_lab/bodhi-sdk-core` | Shared types and ID helpers |
| `packages/web-sdk` | `@bodhi_lab/bodhi-web-sdk` | Thin helpers for embed REST |
| `packages/widget` | `@bodhi_lab/bodhi-widget` | React embed components |

## Setup

```bash
pnpm install
pnpm build
pnpm test
```

## Publishing (scoped renames)

To rewrite the placeholder scope before first publish:

```bash
python3 scripts/prepare_npm_packages.py --scope your-org
```

Then follow the printed `pnpm publish` steps.

## Pushing to GitHub

From this directory (after `git init` if this is a fresh clone):

```bash
git init
git add .
git commit -m "Initial import: sdk-core, web-sdk, widget"
git branch -M main
git remote add origin https://github.com/YOUR_ORG/bodhi-lab-client-packages.git
git push -u origin main
```

Replace the remote URL with your single GitHub repository.
