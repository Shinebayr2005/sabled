<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Shinebayr2005/sabled/main/assets/brand/logo-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/Shinebayr2005/sabled/main/assets/brand/logo-light.svg" />
    <img src="https://raw.githubusercontent.com/Shinebayr2005/sabled/main/assets/brand/logo.svg" alt="sabled" width="280" />
  </picture>
</p>

> **0.7.3 preview** — Run `npm run build` and `npm pack -w sabled` in the repository, then install the archive in your app with `npm i ./sabled-0.7.3.tgz`. Registry commands install stable. **Breaking change** — replace deprecated 0.7.1 props and NativeSelect before upgrading.

Charts include LineChart, AreaChart, BarChart, CompositeChart, Sparkline, BarList and DonutChart. No external chart package is required.

Modern React UI components — zero setup, no CSS imports, imperative `confirm()` and `message()`.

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

Explore the [DataTable dashboard](apps/docs/src/blocks/Dashboard.tsx), sign-in and settings examples at `/blocks`. Export theme presets from `/theming`. Check `/migration` before upgrading from 0.7.1.

The docs serve a generated AI index at `/llms.txt` and a longer reference at
`/llms-full.txt`. Both are regenerated from the workspace during docs development
and builds. Check the installed package declarations for exact types.

Try [order approval](apps/docs/src/components/OrderQueue.tsx) at
`/components/table#order-approval`. Supply orders, an accent color and an async
`onApprove(id)` callback to connect the example to your application.

## Repository layout

| Path              | What                                           |
| ----------------- | ---------------------------------------------- |
| `packages/sabled` | The `sabled` npm package (Rollup, Tailwind v4) |
| `apps/docs`       | Documentation site (Vite), not published       |
| `ROADMAP.md`      | Development plan                               |

## Development

```sh
npm install        # installs every workspace
npm run build      # build the workspace package before starting docs
npm run dev        # docs site using the built package
npm test           # library tests (Vitest + axe)
npm run lint
npm run build -w sabled-docs # typecheck and build docs
npm run size       # bundle-size budget
npm run changeset  # describe a change for the next release
```

Releases: `npm run version-packages` then `npm run release` (publishes `packages/sabled` only).
