# AetherMQ Official Website (`aethermq.com`)

Official multi-page bilingual (EN / 中文) marketing website and public documentation portal for **AetherMQ** — the pure-Rust Shared-Nothing multi-protocol enterprise message broker.

> **Notice**: This repository contains **only** the public website and public technical documentation. AetherMQ engine source code is proprietary and maintained separately.

## Local Development

```bash
bun install
bun run dev       # http://localhost:4321
bun run build     # Static production build -> ./dist
bun run preview   # Preview production static bundle
```

## GitHub Pages Deployment

Pushing to `main` automatically triggers `.github/workflows/deploy.yml`, builds the static Astro bundle (including `CNAME` = `aethermq.com`), and deploys to GitHub Pages.
