# Content is YAML compiled at build time

Lessons, vocab and reference pages live in the repo as YAML, validated with Effect Schema and bundled by a Vite plugin. This lets content be reviewed in pull requests, written in bulk by AI and used offline, and keeps the parser and validator out of the browser bundle. The price is that changing content means a deployment.

## Consequences

Vocab IDs are referenced by lessons and by stored reviews, so an ID must never be renamed or reused once published.
