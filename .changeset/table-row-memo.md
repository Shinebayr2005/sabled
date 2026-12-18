---
"sabled": patch
---

Selecting a row in `Table` or `DataTable` now re-renders only that row instead of every row, which keeps selection instant on large pages (7 component renders instead of 105 on a 100-row page).

Rows re-render when their own data, selection or the `columns` array changes. If a column's `render` reads state from outside the row, build `columns` inside your component (or include that state in a `useMemo` dependency list) so a new array reaches the table when it changes.
