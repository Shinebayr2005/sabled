<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Shinebayr2005/sabled/main/assets/brand/logo-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/Shinebayr2005/sabled/main/assets/brand/logo-light.svg" />
    <img src="https://raw.githubusercontent.com/Shinebayr2005/sabled/main/assets/brand/logo.svg" alt="sabled" width="280" />
  </picture>
</p>

[Documentation](https://sabled.vercel.app/docs) · [Components](https://sabled.vercel.app/components/button) · [Монгол заавар](https://sabled.vercel.app/mn/docs)

**[Sabled UI](https://sabled.vercel.app/)** is a zero-setup React UI library: 150+ React components in TypeScript, with accessible controls, charts and dark mode. No provider or manual CSS import required.

[Public API inventory](https://github.com/Shinebayr2005/sabled/blob/main/packages/sabled/API.md)

## Using Sabled with an AI assistant

After installing sabled, run these commands from the consuming app.

```sh
npx sabled info --json
npx sabled api DataTable --json
npx sabled search "order approval" --json
npx sabled skill --dry-run
npx sabled skill
npx sabled skill doctor --json
```

The CLI reads package metadata and the offline reference without executing app config. Use the nearest app folder in a monorepo. Choose agents with `--agent claude,codex,cursor,opencode,copilot,gemini,windsurf,devin`. Claude uses .claude/skills and the other targets share .agents/skills. Doctor checks local copies and versions. It exits nonzero for missing, stale or edited skills. Use the same agent selection for installation and diagnosis. Review edited or pre-0.9.14 folders before using `--force`, which saves a backup outside the skills directory.

### Local MCP server (0.9.15+)

Run the stdio server from the app containing your installed Sabled package. The client starts the process. A terminal running it directly waits for JSON-RPC input. For clients with an `mcpServers` configuration, merge this entry with existing servers:

```json
{
  "mcpServers": {
    "sabled": {
      "command": "node",
      "args": ["./node_modules/sabled/bin/sabled.mjs", "mcp"]
    }
  }
}
```

For Codex, add this entry to your MCP configuration:

```toml
[mcp_servers.sabled]
command = "node"
args = ["./node_modules/sabled/bin/sabled.mjs", "mcp"]
```

Use an absolute path to the installed CLI if the package is hoisted. Keep the working directory set to the consuming app. Restart the client after upgrading. No API key, network access or file writes are needed by the server.

1. Call `sabled_info` with `{}` to check the project and installed version.
2. Call `sabled_search` with `{"query":"захиалга батлах"}` or `{"query":"data table"}`.
3. Call `sabled_api` with `{"name":"DataTable"}`, then query related types such as `DataQuery`. If the reference differs from the installed version, reinstall the matching package.
4. Call `sabled_check_props` with `{"name":"DataTable","props":["columns","loadpage"]}`. The report flags missing `loadPage` and suggests the correct casing. Unlisted HTML attributes may still be forwarded. Check values, spreads and conditional requirements with TypeScript.

Start with the [component index](https://sabled.vercel.app/llms.txt).
Each component has a JSON file, such as [Select](https://sabled.vercel.app/api/Select.json),
with a version, import, props, callbacks and a standalone TSX example.
Use the [complete API](https://sabled.vercel.app/sabled-api.json) for named types and hooks.
Compare the version with your installed package and check its declarations for inherited HTML props.

## Features

- **160+ Production-Ready Components** - Featuring powerful Confirm dialogs and Message notifications
- **Zero Setup Required** - No providers, context, or configuration needed
- **No CSS Imports Needed** - Styles are automatically included; just use the components
- **Imperative APIs** - Call Confirm and Message directly from anywhere in your code
- **Modern Design System** - Clean, cohesive components with a focus on usability and consistency
- **Performance Optimized** - Tree-shakeable: `{ Button }` is about 5.4 kB with its styles
- **Highly Customizable** - Multiple variants, colors, and sizes for every component
- **Responsive Design** - Works beautifully on all screen sizes
- **Accessibility First** - ARIA compliant with keyboard navigation
- **TypeScript Native** - Full type safety and IntelliSense support

## DataTable and customization

`DataTable` accepts a stable `loadPage(query, signal)` callback returning `Promise<{ rows, total }>`. Filter and sort before paging. Pass the signal to fetch and use stable row IDs to preserve selection. [Working dashboard example](https://github.com/Shinebayr2005/sabled/blob/main/apps/docs/src/blocks/Dashboard.tsx).

Use `--sb-motion-duration`, `--sb-motion-easing` and `--sb-press-duration` for press feedback, `--sb-touch` for the touch area of small controls on phones (40px), `--sb-focus-color` for Button focus and `--sb-table-gap` for DataTable spacing. Reduced motion follows the user's OS setting.

## Installation

```bash
npm install sabled
```

## Quick Start

```tsx
import { Button, confirm, message } from "sabled";

export default function PublishButton({ publish }: { publish: () => Promise<void> }) {
  async function handleClick() {
    if (!(await confirm({ title: "Publish changes?", confirmText: "Publish" }))) return;
    try {
      await publish();
      message.success("Published");
    } catch {
      message.error("Could not publish. Try again.");
    }
  }

  return (
    <Button color="primary" onClick={handleClick}>
      Publish
    </Button>
  );
}
```

## Theming and dark mode

Colors are CSS variables. Override them from your own CSS without a provider.

```css
:root {
  --color-primary: #3cd763; /* every primary-50…900 shade follows */
  --color-danger: #e5484d;
  --sb-font-family: "Inter", sans-serif; /* optional; defaults to the system font */
}
```

Available colors: `primary`, `secondary`, `success`, `warning`, `danger`, `info` (each with `-foreground` and `-50` … `-900`), plus `default-50` … `-900`, `background`, `foreground`, `content1` … `content4`, `divider`.

Dark mode is opt-in. Add `class="dark"` (or `data-theme="dark"`) to `<html>` or any ancestor:

```html
<html class="dark"></html>
```

Or at runtime, for the whole page or one element:

```tsx
import { setTheme, resetTheme } from "sabled";

setTheme({ primary: "#3cd763", radius: "lg", mode: "dark" });
setTheme({ preset: "emerald" }); // or "rose", "mono": light and dark colours plus a radius
setTheme({ mode: "dark", target: panelElement }); // just one subtree
resetTheme();
```

sabled only styles its own elements: the stylesheet does not reset your page.

## Languages

```tsx
import { setLocale } from "sabled";
import { mn } from "sabled/locales";

setLocale(mn); // built-in texts, form messages, dates and numbers in Mongolian
```

For another language pass `{ code: "de", words: { "Next page": "Nächste Seite" } }`; the `Locale` type lists every text. A `locale` or label prop on a component still wins.

## Async confirm and messages

```tsx
import { confirm, message } from "sabled";

// confirm() resolves true / false
if (await confirm({ title: "Delete this file?", type: "danger" })) deleteFile();

// a promise from onConfirm keeps the dialog open with a spinner until it settles
confirm({ title: "Publish?", onConfirm: () => api.publish() });

// loading -> success / error
await message.promise(saveItems(), {
  loading: "Saving…",
  success: (n) => `Saved ${n} items`,
  error: (e) => `Failed: ${e.message}`,
});

const id = message.loading("Uploading…");
message.update(id, { type: "success", text: "Uploaded" });
```

## Server rendering (Next.js)

Import components directly in the Next.js App Router. The browser build includes static CSS dependencies so Next.js can link styles before hydration. No provider or CSS import is required. The production example tests this with JavaScript disabled.

If you previously imported `sabled/styles.css` in your layout, remove that import to avoid shipping overlapping styles. The full stylesheet remains available for custom SSR pipelines. Plain Node ESM and CommonJS continue to work without a CSS loader.

## Bundle size

The ESM build has one file per component, and each component imports only its own CSS (plus a small shared base once). `import { Button } from "sabled"` ships about 5.4 kB (brotli) including styles. Styles target browsers with `color-mix()` and `@property` support (2023+).

## Message Variants

The Message component now supports 5 different visual variants to match your design needs:

```tsx
import { message } from "sabled";

// Default - Standard appearance
message.success("Standard success message");

// Solid - Bold, high contrast for critical messages
message.error({ text: "Critical error!", variant: "solid" });

// Minimal - Subtle, low visual impact
message.info({ text: "Auto-saved", variant: "minimal" });

// Outlined - Clean, professional border design
message.warning({ text: "Review required", variant: "outlined" });

// Ghost - Transparent, non-intrusive
message.success({ text: "Connected", variant: "ghost" });
```

**Made by SHINEE** - Trying to make great UIs easily.

## Field callbacks

Use `onValueChange` to receive the selected value from `DatePicker`, `Select` and `Combobox`. With `value`, update the parent state in the callback. With `defaultValue`, the field manages subsequent edits.

| Field                | Cleared value |
| -------------------- | ------------- |
| DatePicker, Combobox | `null`        |
| Select               | `""`          |
| Select with multiple | `[]`          |

`DatePicker` also supports `onChange`. Passing the same handler to both names calls it once. For an editable `Combobox`, use `onInputChange` for the search text.
