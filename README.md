<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Shinebayr2005/sabled/main/assets/brand/logo-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/Shinebayr2005/sabled/main/assets/brand/logo-light.svg" />
    <img src="https://raw.githubusercontent.com/Shinebayr2005/sabled/main/assets/brand/logo.svg" alt="sabled" width="280" />
  </picture>
</p>

[Documentation](https://sabled.vercel.app/docs) · [Components](https://sabled.vercel.app/components/button) · [Монгол заавар](https://sabled.vercel.app/mn/docs)

Modern React UI components with zero setup, no CSS imports, imperative `confirm()` and `message()`.

```sh
npm install sabled
```

```tsx
import { Button, message } from "sabled";

<Button color="primary" onClick={() => message.success("Saved!")}>
  Save
</Button>;
```

See the [package README](packages/sabled/README.md) for theming, SSR and async examples.

Explore the [DataTable dashboard](apps/docs/src/blocks/Dashboard.tsx), sign-in and settings examples at `/blocks`. Export theme presets from `/theming`.

Try [order approval](apps/docs/src/components/OrderQueue.tsx) at
`/components/table#order-approval`. Supply orders, an accent color and an async
`onApprove(id)` callback to connect the example to your application.

## Using Sabled with an AI assistant

The `sabled` skill teaches your coding agent the real Sabled API (offline prop reference, TSX examples, interaction recipes and a lookup script). It uses the open Agent Skills format, so it works in Claude Code, Codex, OpenCode, Cursor and others.

Pick one way to install it:

```sh
# Claude Code, Codex and OpenCode, matching your installed sabled version
npx sabled skill

# any of 40+ agents through the open skills CLI
npx skills add Shinebayr2005/sabled
```

As a Claude Code plugin:

```text
/plugin marketplace add Shinebayr2005/sabled
/plugin install sabled@skill
```

Then type `/sabled` in Claude Code (`/sabled:sabled` from the plugin) or `$sabled` in Codex. Offline: download the [ZIP](https://sabled.vercel.app/downloads/sabled.zip) ([SHA-256](https://sabled.vercel.app/downloads/sabled.zip.sha256)) and extract `sabled` into `.claude/skills/` or `.agents/skills/`. The source lives in [skills/sabled](skills/sabled). See the [installation guide](https://sabled.vercel.app/installation).

Start with the [component index](https://sabled.vercel.app/llms.txt).
Each component has a JSON file, such as [Select](https://sabled.vercel.app/api/Select.json),
with a version, import, props, callbacks and a standalone TSX example.
Use the [complete API](https://sabled.vercel.app/sabled-api.json) for named types and hooks.
Compare the version with your installed package and check its declarations for inherited HTML props.

## Repository layout

| Path              | What                                           |
| ----------------- | ---------------------------------------------- |
| `packages/sabled` | The `sabled` npm package (Rollup, Tailwind v4) |
| `apps/docs`       | Documentation site (Vite), not published       |
| `ROADMAP.md`      | Development plan                               |

## Development

```sh
npm install        # installs every workspace
npm run hooks:install # once per clone, enable format and lint checks before push
npm run build      # build the workspace package before starting docs
npm run dev        # docs site using the built package
npm test           # library tests (Vitest + axe)
npm run format:check # check Prettier before pushing, as CI does
npm run lint
npm run typecheck
npm run build -w sabled-docs # typecheck and build docs
npm run size       # bundle-size budget
npm run changeset  # describe a change for the next release
```

If CI fails at **Format**, run `npx prettier --write path/to/file.tsx` for each file
listed in the log, then rerun `npm run format:check`.

The hook checks the working tree and stops the push if Prettier or ESLint fails.
If you already use a custom Git hooks directory, add the two commands from
`.githooks/pre-push` to your existing hook instead of running `hooks:install`.

### Browser checks

After `npm run build`, run `npm run check:browser-examples` to check desktop
and 320px touch layouts, disabled controls, and press transitions. Run
`npm run e2e -- e2e/controls.spec.ts` to compare the light and dark control
screenshots and check keyboard and touch interactions. For an intentional
visual change, inspect the diff, then use `npm run e2e -- e2e/controls.spec.ts --update-snapshots`
and review both PNGs in `e2e/snapshots` before committing.

### Releases

Run `npm run version-packages` then `npm run release` (publishes `packages/sabled` only).
