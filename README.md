<img src="apps/web/public/sparrow.svg" alt="" width="120">

# Plapperspatz

_plappern_ (to chatter) + _Spatz_ (sparrow): short German lessons and flashcards for people who want to talk.

**[Open the app](https://louislp.github.io/plapperspatz/)**

## Development

Needs Node 22.18 or later and pnpm.

```sh
pnpm install
pnpm dev
pnpm check
```

Lessons, vocab and reference pages are YAML files in [`packages/content/data`](packages/content/data). The build fails if one is incomplete or links to something that doesn't exist.

Login and sync are optional and stay hidden until a Supabase project is configured, see [`docs/supabase.md`](docs/supabase.md).

## Roadmap

- [x] Scaffold: app shell, design tokens, content pipeline
- [ ] Learning loop: flashcards, daily session, lesson player
- [ ] Starter content
- [x] Login and sync
- [x] Your own words

## Licence

Code is [MIT](LICENSE). Content in `packages/content/data` is [CC BY-SA 4.0](packages/content/LICENSE.md).
