---
"sabled": patch
---

SearchInput now disables its search button with the field. SearchInput, TagsInput, Rating and ToggleGroup respect cancelled keyboard events. TagsInput also preserves tags when Backspace is used during text composition.

Improve touch targets and focus feedback in input fields, synchronize rating previews with keyboard selection, and respect RTL navigation and disabled groups in ToggleGroup. Share field styles and avoid resize observers on plain inputs.

Use shared presence motion for messages, keep exits inert, and avoid horizontal overflow on small screens. Keep Select text and backgrounds in sync during theme changes.

Select preserves numeric zero, supports Delete on a closed non-searchable field, and prevents clearing a disabled field or submitting the form on clear.
