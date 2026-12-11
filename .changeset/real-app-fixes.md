---
"sabled": patch
---

Fixes found while building a second example app (projects, wizard, tour):

- `fullWidth` fields (Input, Textarea, DateRangePicker and the other framed fields) no longer add `w-full` when you pass your own `w-*` class, so `className="w-72"` works.
- AvatarGroup takes its size from the avatars inside when `size` isn't set, and overlaps them by the right amount for each size.
- Menu and NavLink items without `href` render a `<button>`, so they can be reached with Tab and picked with Enter.
- AppShell renders its sidebar as an `<aside>` (labelled "Sidebar"), so a `<nav>` inside it, such as Menu, stays the page's main navigation landmark.
- Modal: the header and footer use the panel colour instead of a faint gradient, and the open and close motion takes 200 ms instead of 300–400 ms.
- `Select native` is as tall as the other fields in the same row.
- Deprecation warnings from Dropdown and Table name the component you used, not an internal one.
- BarList has a new look: every row gets a faint track so short bars still read, bars fill with a soft gradient, link rows show an arrow on hover, and values and tracks line up in one column across rows.
- DonutChart, Sparkline and StatCard match the new BarList: the DonutChart legend lines up value and share in columns (bottom legends show the share), bar sparklines fade towards the base, the last point has a soft halo, and StatCard puts the sparkline beside the number with the change on its own line, so nothing wraps in narrow cards.
