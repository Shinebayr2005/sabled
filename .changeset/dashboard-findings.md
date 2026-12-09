---
"sabled": patch
---

Fixes found while building a real admin dashboard with sabled:

- Dark mode: light shades (`bg-danger-50` and friends) now mix towards the dark surface instead of black, so they no longer look darker than the panel they sit on. Invalid and coloured filled fields use a see-through tint, so the error shows in the field, not only in the text under it.
- `notification` with an `action` (e.g. "Undo") stays 10 s by default instead of 4.5 s, so there is time to reach the button. An explicit `duration` still wins.
- Steps (horizontal) stayed vertical in apps whose own Tailwind sheet has `.flex-col`; responsive classes now use split ranges (`max-sm:` / `sm:`). Same fix for Modal `placement="top"`.
- Tabs (vertical), RadioGroup and the notification stacks no longer put two classes for the same property on one element.
- `SelectOption` is exported, so option lists can be typed.
