---
"sabled": patch
---

Motion and form-control polish:

- Popover, Dropdown, Select, DatePicker and Tooltip animate out as well as in, and follow their trigger while the page scrolls instead of catching up afterwards. Tooltip flips to the other side when there is no room.
- Select: `searchable` types into the field itself (no second input in the list); a `loading` Select can't be opened or picked from.
- Checkbox has its own box with a drawn-in tick and an indeterminate dash, and the label is centred on it. Table row selection uses it too, with a matching radio for `selectionMode="single"`.
- Switch: thumb icons and the loading ring stay visible in dark mode; the track grows to fit its text.
- Radio: the label sits closer to the control.
- Message: `showProgress` is a thin bar that runs and pauses on hover; `action` renders as a small button. `bordered` is deprecated, use `variant="outlined"`.
- Skeleton: `circle` is deprecated, use `radius="full"` with a square size.
- Tabs keep their indicator in place when `fullWidth` changes, and the list only spans the row with `fullWidth`. Pagination slides the active page highlight. Tree rows grow and fold when opened and closed.
- Textarea follows the resize handle without lag. Upload in picture mode shows thumbnails at a usable size, including for images added while the list was in text mode.
