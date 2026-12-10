---
"sabled": minor
---

Select, fields, calendar and chart polish.

- `<Select native>` renders the browser's own select with the same field look (system picker on phones, optgroups from `group`). `NativeSelect` is deprecated in its favour.
- Input, Textarea, Select, DatePicker and NumberInput share one variant set: `filled`, `faded`, `outlined`, `underlined` and `borderless`.
- Calendar, DatePicker and DateRangePicker: press the month title to pick a month, then a year, so a date years back is a few presses away.
- AppShell gains `height` and sticky columns: the header and sidebar stay in place while the content scrolls. Sidebar puts its collapse toggle on the edge and centres the collapsed rail.
- TreeSelect in single mode opens a parent on press instead of picking it; `selectableParents` opts back in. Tree gains `selectBranches`.
- DonutChart (`variant` donut, pie or semi), BarList (`variant` tinted or line, `showPercent`) and Sparkline (`variant` area, line or bar, `curve="smooth"`) take a `palette` and animate in. DonutChart no longer clips the hovered slice.
- TagsInput tags stay visible on the field's hover colour; AngleSlider text can't be selected while dragging; nested Menu and NavLink items open with a height animation; hover states in Cascader, TimePicker, Pill and SignaturePad ease instead of snapping.
