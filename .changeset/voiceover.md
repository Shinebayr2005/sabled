---
"sabled": patch
---

Fixes found by running VoiceOver on macOS over twenty components.

- Table says how it is sorted after a press on a column title, and Pagination says the page it went to. VoiceOver says nothing when only `aria-sort` or `aria-current` changes.
- An error `message()` is read once. VoiceOver used to repeat it three times.
- Tooltip opens at once when the keyboard reaches its control, so its text is read together with the control. The pointer still waits for `delay`.
