---
"sabled": minor
---

Feedback from real use:

- One press feel for everything that can be pressed: buttons, icon buttons (close, burger, copy, theme toggle), chips, tabs, pagination, toggles, segmented controls, calendar days, pressable cards and avatars. A full-width Button now sinks about 4px like a short one instead of shrinking by 20px.
- CommandPalette: a command's `shortcut` (e.g. `"mod+n"`, `"?"`) now runs it from anywhere on the page and is shown in the reader's platform style (⌘N / Ctrl+N). Shortcuts match the physical key, so they also work on Cyrillic and other layouts. Plain keys never fire while typing in a field. New `shortcutScope` limits shortcuts to focus inside an element; `commandShortcuts={false}` turns command shortcuts off. `useHotkeys` / `matchHotkey` share the same matching.
- Tree: a press on a row with children opens or closes it, as in MUI and most file trees. `expandAction="doubleClick"` or `false` (arrow only) keeps the old behaviour.
- message(): the `action` button sits at the right end of the message. notification(): actions align to the right.
- SearchInput no longer shows the browser's own clear button next to the sabled one.
- Editable no longer wraps short text onto two lines.
- Dark theme: `background` is #0b0b0d instead of pure black, so Navbar and other page-level surfaces sit on dark pages without looking like holes.
