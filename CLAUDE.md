# Plapperspatz

German learning webapp. Use the terms in `GLOSSARY.md`; read `docs/adr/` before changing how things fit together.

- `apps/web`: Vue app
- `packages/core`: scheduling, session and review rules in plain TypeScript, no Vue and no Effect
- `packages/content`: YAML content in `data/`, its schemas and the Vite plugin

`pnpm check` runs lint, types, tests and build in parallel. It must pass before a commit.

## Code

- No comments, in any language. The one exception is a comment linking the external source of a workaround. ESLint enforces this in JS, TS, Vue and CSS.
- Keep interfaces lean: few props, few exports, no options without a caller.
- Make invalid states unrepresentable. No `any`, no unexplained casts.
- Effect is only for the edges: content validation and sync.
- Dependencies go in the catalog in `pnpm-workspace.yaml`.
- User-facing changes need a changeset (`pnpm changeset`).

## Styles

- Vanilla CSS in `<style scoped>`.
- Components use semantic tokens (`styles/semantic.css`) only. Primitives (`styles/primitives.css`) are referenced from semantic tokens and nowhere else.
- Generic components live in `components/ui`, are prefixed `Ui` and build on Reka UI when it has a matching primitive.
- Never show a noun without its article, and never signal gender by colour alone.

## Content

- Standard German from Germany, explanations in English.
- New or changed content is `status: draft`, which means checked by AI. Only a person sets `reviewed`.
- Prefer words and phrases people say out loud in the lesson's situation.
- Mark vocab in dialogues and examples as `[kümmere mich](sich-kuemmern-um)`, repeating the ID on each part of a split verb. Prefer the longest vocab that fits.
- Put the part to notice in a reference page or a lesson's grammar between asterisks, as in `an*ge*meldet`.
- Before a merge, check new or changed content in a separate pass from the one that wrote it:
  - gender, plural, present and perfect forms against a dictionary
  - every German sentence for grammar, and for whether people would say it in that situation
  - translations against the German
  - rewrite doubtful sentences or list them in the pull request
- Never rename or reuse a published vocab ID.
- This repo is public: no personal details in content, examples or docs.
