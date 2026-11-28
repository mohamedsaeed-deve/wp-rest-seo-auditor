# WP REST SEO Auditor

A lightweight **Node.js** CLI utility for Technical SEO engineers working with WordPress websites over the **WP REST API**.

## Features

- Detects duplicate `<h1>` tags accidentally pasted inside post content.
- Flags media attachments missing `alt_text`.
- Automatically strips stray `utm_source=` query strings from internal post links so Screaming Frog and Googlebot crawl clean canonical URLs.

## Setup

```bash
npm install
cp .env.example .env
# Add your WP Application Password inside .env
npm run audit
```

## Author

**Mohamed ElSaeed** — [mohamedelsaeed.com](https://mohamedelsaeed.com)
