# -LAN-'s Blog

Personal blog hosted at [yeningxue.com](https://yeningxue.com), built with [Astro](https://astro.build) and [Fuwari](https://github.com/saicaca/fuwari).

## Commands

| Command | Description |
| :--- | :--- |
| `pnpm install` | Install dependencies |
| `pnpm dev` | Start local dev server (`localhost:4321`) |
| `pnpm build` | Build production site to `./dist` and generate Pagefind search index |
| `pnpm preview` | Preview the built site locally (including Pagefind search) |
| `pnpm check` | Run Astro type checks |
| `pnpm new-post -- <slug>` | Create a new post in `src/content/posts/` |

## Enabling Giscus Comments

1. Enable **Discussions** in this repository's GitHub Settings.
2. Install the [giscus GitHub App](https://github.com/apps/giscus) on `laipz8200/laipz8200.github.io`.
3. Copy the `data-category-id` value from [giscus.app](https://giscus.app/zh-CN) into `giscusConfig.categoryId` in `src/config.ts` and set `enable: true`.
