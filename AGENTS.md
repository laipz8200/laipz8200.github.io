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
category: "programming" # Typical values: programming, thoughts, life
draft: false
---
```

- Always format `published` as `YYYY-MM-DD` (no time or timezone offset) so dates stay consistent across timezones and match legacy `/:year/:month/:day/:slug/` redirects.
- For photo-heavy travel posts, wrap consecutive Markdown images in `<div class="photo-gallery">` with blank lines inside the `<div>` so Markdown renders them into the 2-column responsive masonry gallery + swipeable PhotoSwipe lightbox.

### Static Pages & Assets
- About page (`Whoami` & friend links): `src/content/spec/about.md`
- Site branding, navigation, profile, license, analytics, and Giscus config: `src/config.ts`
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
