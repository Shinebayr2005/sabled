---
"sabled": patch
---

Fixes found by running NVDA over twenty components in Chrome and Firefox:

- `message()` and `notification()` are read out. They were silent, because the toast arrived together with its live region.
- Calendar, DatePicker and MonthPicker receive the arrow keys, and DatePicker says the date that was chosen.
- SortableList rows can be picked up and moved in NVDA's reading mode.
- Combobox says its label and role on focus instead of its first option.
- The star of a required label is no longer read as "star".
