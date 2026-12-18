---
"sabled": patch
---

An app's own Tailwind utilities now always win over sabled's, whatever order the stylesheets load in. sabled's CSS layers now sit inside the `components` layer (`components.utilities` and so on), below the app's `utilities` and above its `base`. Before, when a bundler linked a lazily loaded component's sheet after the app's CSS, sabled's `.hidden` could override an app's `lg:flex`, so `hidden lg:flex` elements stayed hidden until a reload.
