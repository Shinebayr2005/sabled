<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Shinebayr2005/sabled/main/assets/brand/logo-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/Shinebayr2005/sabled/main/assets/brand/logo-light.svg" />
    <img src="https://raw.githubusercontent.com/Shinebayr2005/sabled/main/assets/brand/logo.svg" alt="sabled" width="280" />
  </picture>
</p>

A modern React component library designed for practical, accessible, and beautiful user interfaces. Built with TailwindCSS and TypeScript, Sabled offers zero-setup APIs for Confirm dialogs and Message notifications, making it easy to create production-ready UIs with minimal configuration.

## Features

- **160+ Production-Ready Components** - Featuring powerful Confirm dialogs and Message notifications
- **Zero Setup Required** - No providers, context, or configuration needed
- **No CSS Imports Needed** - Styles are automatically included; just use the components
- **Imperative APIs** - Call Confirm and Message directly from anywhere in your code
- **Modern Design System** - Clean, cohesive components with a focus on usability and consistency
- **Performance Optimized** - Tree-shakeable: `{ Button }` is about 6 kB with its styles
- **Highly Customizable** - Multiple variants, colors, and sizes for every component
- **Responsive Design** - Works beautifully on all screen sizes
- **Accessibility First** - ARIA compliant with keyboard navigation
- **TypeScript Native** - Full type safety and IntelliSense support

## Installation

```bash
npm install sabled
```

## Quick Start

```tsx
import { Confirm, Message, Button, Input, Card } from "sabled";

function App() {
  const handleDelete = () => {
    Confirm({
      title: "Delete Item",
      message: "Are you sure you want to delete this item? This action cannot be undone.",
      confirmText: "Delete",
      cancelText: "Cancel",
      variant: "danger",
      onConfirm: () => {
        // Perform delete action
        console.log("Item deleted");
        Message.success({
          text: "Item deleted successfully!",
          variant: "solid", // NEW: Use solid variant for emphasis
          showProgress: true,
          action: {
            label: "Undo",
            onClick: () =>
              Message.info({
                text: "Undo feature coming soon!",
                variant: "minimal", // NEW: Use minimal variant for subtle info
              }),
          },
        });
      },
      onCancel: () => {
        console.log("Delete cancelled");
        Message.info({
          text: "Delete operation cancelled",
          variant: "ghost", // NEW: Use ghost variant for non-intrusive feedback
        });
      },
    });
  };

  const handleSearch = (value: string) => {
    console.log("Searching for:", value);
    if (value.trim()) {
      Message.info({
        text: `Searching for: ${value}`,
        variant: "outlined", // NEW: Use outlined variant for clean look
        description: "Please wait while we search...",
        showProgress: true,
        pauseOnHover: true,
      });
    }
  };

  return (
    <div className="p-6">
      <Card variant="bordered" className="p-6">
        <h2 className="text-xl font-semibold mb-4">User Management</h2>
        <div className="flex gap-4">
          <Input
            label="Search users"
            placeholder="Type to search..."
            variant="bordered"
            onChange={handleSearch}
          />
          <Button variant="bordered" color="danger" onClick={handleDelete}>
            Delete Selected
          </Button>
        </div>
      </Card>
    </div>
  );
}
```

## Theming and dark mode

Colors are CSS variables. Override them from your own CSS — no provider needed:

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
setTheme({ mode: "dark", target: panelElement }); // just one subtree
resetTheme();
```

sabled only styles its own elements: the injected stylesheet does not reset your page.

## ⏳ Async confirm and messages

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

No setup needed here either: components work in the App Router as they are (every module is marked `"use client"`) and inject their own styles in the browser.

Optional: server-rendered HTML shows unstyled for a moment until the JavaScript loads. If you want the first paint styled too, import the static stylesheet once and sabled skips its runtime injection:

```tsx
// app/layout.tsx
import "sabled/styles.css";
```

## Bundle size

The ESM build has one file per component, and each component injects only its own CSS (plus a small shared base once). `import { Button } from "sabled"` ships about 6 kB (brotli) including styles. Styles target browsers with `color-mix()` and `@property` support (2023+).

## Message Variants

The Message component now supports 5 different visual variants to match your design needs:

```tsx
// Default - Standard appearance
Message.success("Standard success message");

// Solid - Bold, high contrast for critical messages
Message.error({ text: "Critical error!", variant: "solid" });

// Minimal - Subtle, low visual impact
Message.info({ text: "Auto-saved", variant: "minimal" });

// Outlined - Clean, professional border design
Message.warning({ text: "Review required", variant: "outlined" });

// Ghost - Transparent, non-intrusive
Message.success({ text: "Connected", variant: "ghost" });
```

**Made by SHINEE** - Trying to make great UIs easily.
