<img src="apps/web/public/sparrow.webp" alt="" width="120">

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

The sparrow is a 3D model in [`tools/logo`](tools/logo). `pnpm sparrow` renders the logo, the icons and the poses the app uses again, and `pnpm sparrow hello lost` renders the named poses from `poses.js` into `tools/logo/out`. Both need Chrome. `pnpm sparrow:play` opens a page to pose the sparrow with sliders and copy the result into `poses.js`.

## Roadmap

- [x] Scaffold: app shell, design tokens, content pipeline
- [x] Learning loop: flashcards, daily session, lesson player
- [x] Starter content
- [x] Login and sync
- [x] Your own words

## Licence

Code is [MIT](LICENSE). Content in `packages/content/data` is [CC BY-SA 4.0](packages/content/LICENSE.md).
