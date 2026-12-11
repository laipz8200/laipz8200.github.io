# Repository Guidelines for Agents

This repository hosts `-LAN-'s Blog` (`https://yeningxue.com`), built with **Astro 5** and the **Fuwari** theme, using `pnpm` and deployed to GitHub Pages (`gh-pages` branch) from `master`.

## Tech Stack & Commands

Always use `pnpm` (do not use `npm` or `yarn`; enforced via `only-allow pnpm` and `pnpm-lock.yaml`).

- `pnpm install --frozen-lockfile` — Install dependencies
- `pnpm dev` — Start local dev server (`http://localhost:4321/`) with hot reload
- `pnpm build` — Build production static site (`./dist`) and Pagefind search index (`./dist/pagefind`)
- `pnpm preview` — Preview `./dist` locally (required to test Pagefind search)
- `pnpm check` — Run Astro / TypeScript diagnostics (`astro check`)
- `pnpm lint` / `pnpm format` — Run Biome checks and formatting on `./src`
- `pnpm new-post -- <slug>` — Scaffold a new post in `src/content/posts/`
- `pnpm sync-neodb` — Refresh the fallback NeoDB reading list snapshot (`src/data/neodb-books.json`)

## Content Guidelines

### Blog Posts (`src/content/posts/`)
- Create standalone posts as `src/content/posts/<slug>.md`, or folder-based posts as `src/content/posts/<slug>/index.md` when co-locating local images.
- Reference co-located images with relative paths (e.g. `./photos/example.webp`) so Astro automatically optimizes responsive `srcset` widths and lazy loading.
- Standard frontmatter schema (defined in `src/content/config.ts`):

```yaml
---
title: "Post Title"
published: 2026-12-11
description: "Concise plain-text summary for post cards, SEO, and RSS"
image: "" # Optional cover image (e.g. "./photos/cover.webp")
tags: []
category: "programming" # Typical values: programming, thoughts, life, toys
draft: false
---
```

- Always format `published` as `YYYY-MM-DD` (no time or timezone offset) so dates stay consistent across timezones and match legacy `/:year/:month/:day/:slug/` redirects.
- For photo-heavy travel posts, wrap consecutive Markdown images in `<div class="photo-gallery">` with blank lines inside the `<div>` so Markdown renders them into the 2-column responsive masonry gallery + swipeable PhotoSwipe lightbox.

### Image Compression (Zipic)
- Before committing new photos or large images placed in `src/content/posts/<slug>/`, compress and resize them locally using the **Zipic CLI** with the saved **`Blog Photos`** preset (`format: webp`, `level: 3`, `longest-side: 2400`, in-place without suffix or subfolder):

```bash
zipic compress --json --preset "Blog Photos" src/content/posts/<slug>/photos
```

- Always pass `--json`, check the process exit code, `isError`, and every `data.results[].state` (report `saved_pct` for `success` rows only).
- Because the `Blog Photos` preset converts and replaces files in place (`overwrite: true`, `location: original`), only run it on assets copied into the post folder — pass `--output <dir>` if originals outside the repo must be preserved.
- If source files were converted from `.jpg` / `.png` / `.heic` to `.webp`, update the Markdown image references to match the `.webp` filenames.
- If the `Blog Photos` preset does not exist on a new machine, recreate it with:

```bash
zipic preset create --json --name "Blog Photos" --format webp --level 3 --longest-side 2400 --location original --no-suffix --no-subfolder --overwrite
```

### Static Pages & Assets
- About page bio (`Whoami`): `src/content/spec/about.md`
- About page reading list: auto-synced at build time from NeoDB (`src/utils/neodb.ts` + `src/components/misc/NeoDBBooks.astro`), with fallback snapshot `src/data/neodb-books.json` and daily scheduled rebuilds in `.github/workflows/pages.yml` (`SKIP_NEODB_SYNC=1` skips live fetch offline).
- Site branding, navigation, profile, license, analytics, NeoDB, friend links, and Giscus config: `src/config.ts`
- Custom domain & GitHub Pages files: keep `public/CNAME` (`yeningxue.com`) and `public/.nojekyll` intact.
- Legacy Hexo URL redirects live in `src/pages/[year]/[month]/[day]/[slug].astro`, `src/pages/archives/index.astro`, `src/pages/categories/index.astro`, and `src/pages/tags/index.astro` (filtered out of sitemap and Pagefind). Do not remove them unless intentionally breaking old URLs.

## Verification

Before committing changes to configuration, components, layouts, or posts:
1. Run `pnpm check` and ensure 0 errors.
2. Run `pnpm build` and confirm both Astro and Pagefind succeed cleanly.

## Git & Commit Conventions

1. Use **Conventional Commits** (`<type>(<scope>): <subject>`), for example:
   - `feat(post-name): create a new post`
   - `docs(post-name): update post content`
   - `fix(travel-to-shaanxi): fix tag typo`
   - `style(theme): adjust photo gallery spacing`
   - `chore(deps): update astro dependencies`
   - `docs(agents): update agent guidelines`
2. Keep commits focused — separate content changes, configuration/theme changes, and tooling/docs updates into distinct commits.
3. Do not commit generated artifacts (`dist/`, `.astro/`, `node_modules/`, `.DS_Store`).
