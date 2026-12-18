<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Shinebayr2005/sabled/main/assets/brand/logo-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/Shinebayr2005/sabled/main/assets/brand/logo-light.svg" />
    <img src="https://raw.githubusercontent.com/Shinebayr2005/sabled/main/assets/brand/logo.svg" alt="sabled" width="280" />
  </picture>
</p>

[Documentation](https://sabled.vercel.app/docs) · [Components](https://sabled.vercel.app/components/button) · [Монгол заавар](https://sabled.vercel.app/mn/docs)

**[Sabled UI](https://sabled.vercel.app/)** (`sabled` on npm) is an open-source React UI library: 150+ TypeScript components with zero setup, no CSS imports, imperative `confirm()` and `message()`.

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

## Customization

Use the [theme builder](https://sabled.vercel.app/theming) to preview settings, save editable JSON or download CSS and TypeScript. For CSS, apply the file's `data-theme` value to `<html>`. In a Tailwind v4 stylesheet, import `"sabled/scales.css"` immediately after `"tailwindcss"` so shared utilities use the same scale.

```tsx
import { Button, Input, createComponent, setTheme } from "sabled";

setTheme({
  primary: "#155e75",
  spacing: "0.25rem",
  density: "compact",
  fontSize: "1rem",
  borderWidth: "1px",
  shadow: "0 4px 16px rgb(0 0 0 / 12%)",
});

const Action = createComponent(Button, {
  defaults: { size: "sm", radius: "lg" },
  variants: { checkout: { color: "primary", variant: "shadow" } },
});

<Action customVariant="checkout" size="lg">
  Pay
</Action>;
<Input label="Email" classNames={{ label: "caption" }} styles={{ input: { fontSize: 16 } }} />;
```

Instance props take precedence over a custom variant and defaults. Classes accumulate and inline styles merge by slot. Use the component API table for supported slot names. Single elements accept their normal `className` and `style` props.

Start from a built-in preset with `setTheme({ preset: "rose" })` (also `"emerald"` and `"mono"`). Each sets primary and secondary colours with their own light and dark fills, plus a corner radius; any option you pass next to it wins. Presets write their colours as CSS `light-dark()`, so they need a 2024 or newer browser.

Pass a DOM element as `target` to scope `setTheme`, then call `resetTheme(target)` to clear the overrides. For server rendering, `themeVariables(options)` returns the CSS variables without touching the DOM. Set the mode separately with `data-theme="dark"` or `data-theme="light"`.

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
