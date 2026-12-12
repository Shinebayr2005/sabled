<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Shinebayr2005/sabled/main/assets/brand/logo-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/Shinebayr2005/sabled/main/assets/brand/logo-light.svg" />
    <img src="https://raw.githubusercontent.com/Shinebayr2005/sabled/main/assets/brand/logo.svg" alt="sabled" width="280" />
  </picture>
</p>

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

See the [package README](packages/sabled/README.md) for the full component list.

## Repository layout

| Path              | What                                           |
| ----------------- | ---------------------------------------------- |
| `packages/sabled` | The `sabled` npm package (Rollup, Tailwind v4) |
| `apps/docs`       | Documentation site (Vite), not published       |
| `ROADMAP.md`      | Development plan                               |

## Development

```sh
npm install        # installs every workspace
npm run dev        # docs site with live library source
npm test           # library tests (Vitest + axe)
npm run lint
npm run build      # build the library
npm run size       # bundle-size budget
npm run changeset  # describe a change for the next release
```

Releases: `npm run version-packages` then `npm run release` (publishes `packages/sabled` only).
