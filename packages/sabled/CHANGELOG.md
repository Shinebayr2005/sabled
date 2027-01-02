# sabled

## 0.9.58

### Patch Changes

- 03fd529: Right to left, Input and SearchInput no longer grow past their container when they have an icon, a unit or a clear button. VirtualList fills the width of a flex row instead of disappearing.
- Table with `virtual`: scrolling just after its box or rows change size no longer jumps back to where it was.

## 0.9.57

### Patch Changes

- Calendar and EventCalendar: a page drawn on an earlier day, or by a server in another time zone, hydrates without an error and then shows the reader's own today and month.

## 0.9.56

### Patch Changes

- Docs: component pages are shorter, with repeated sections merged, and each page loads only its own prop data.
- Carousel: on a busy page the current slide no longer stays one off from the slide on screen when a glide passes a slide and goes on before React has drawn it.

## 0.9.55

### Patch Changes

- 7a06561: Carousel, Table, Tabs and Marquee no longer push a CSS grid or flex row wider than the screen. They keep the width they are given and scroll inside it.

## 0.9.54

### Patch Changes

- Update from 0.9.50 if you use TimePicker: opening it crashed the page in the published package.

  - TimePicker opens again. The minifier had broken one variable; every build is now checked for names that do not exist.
  - Carousel, Transfer and Pagination keep the keyboard focus when the button you pressed turns off, such as Next on the last page.
  - ContextMenu gives the focus back to its control in Firefox after Shift+F10.
  - Screen readers hear more: the slide Carousel went to, what Transfer moved, tags added to and removed from TagsInput, and the title of Stepper's step.
  - VoiceOver reads the whole value of TreeSelect, Cascader, TimePicker, MonthPicker, DateRangePicker and DateTimePicker. It used to cut the end off. Splitter's percentage is right too.

## 0.9.53

### Patch Changes

- e8a72da: Fixes found by running VoiceOver on macOS over twenty components.

  - Table says how it is sorted after a press on a column title, and Pagination says the page it went to. VoiceOver says nothing when only `aria-sort` or `aria-current` changes.
  - An error `message()` is read once. VoiceOver used to repeat it three times.
  - Tooltip opens at once when the keyboard reaches its control, so its text is read together with the control. The pointer still waits for `delay`.

## 0.9.52

### Patch Changes

- Charts with round axes, and less room above a table.

  - LineChart, AreaChart, BarChart, StackedBarChart, CompositeChart and ScatterChart number their axes in round steps (0, 10, 20…) that cover the data. They used to split the data's own range into four, which gave labels such as 18.75. A bar or area chart where everything is 0 starts at 0, not at -1.
  - SavedViews takes one line where it fits: the name field, its button and the saved views. The field's name is inside it, and still read by screen readers.
  - DataTable's search shows its name and a search icon inside the field, not a label above it.

## 0.9.51

### Patch Changes

- Fixes from building an order-management app on sabled from npm (it is in `examples/orders`).

  - Table: `selectOnRowClick={false}` lets a click open the row (`onRowAction`) while its checkbox selects it. On a table wider than the screen, the empty message, the error and a row's details stay in view.
  - Form: `onSubmit` can return `{ errors: { email: "Already taken" } }` to show the server's answer under the fields. An error also goes away when the app itself fills the field in. Pointing at an empty Combobox no longer opens its list.
  - Every date and time picker, Cascader, TreeSelect, ColorInput, CheckboxGroup and RadioGroup take `aria-label`; it used to be dropped.
  - DataTable keeps its rows, dimmed, while the next ones load. It used to shrink to one line and jump.
  - DonutChart and BarList take theme colour names such as `color="success"`. They used to draw nothing.
  - Messages and notifications in the same corner no longer cover each other.
  - FilterBar's selects can be cleared in the field.
  - DateRangePicker, DateTimePicker, TimePicker, MonthPicker, TreeSelect, Cascader and ColorInput are as tall as the other fields: 40px, not 44px.
  - Carousel no longer stops a slide early, or pulls back to one it passed, when moves follow each other quickly on a busy page.
  - DrawerForm, FilterBar, SavedViews and DataTable's Retry use quiet buttons next to the main one, and DrawerForm's save error is red.

## 0.9.50

### Patch Changes

- A checked release of everything since 0.9.40: Table and DataTable props and 100,000 virtual rows, Tabs, Accordion, Slider, Rating, Progress, overlays, Pagination, Upload, Avatar, new Button and Card looks, larger touch areas, and `setLocale`. The API only grew. Compared with 0.9.40, components mount and update as fast as before within a few percent (`research/0.9.50-performance.md`).

## 0.9.49

### Patch Changes

- Every built-in text in your language, with one call. `setLocale(mn)` puts the names of icon buttons, empty and error states, the texts of Upload, Transfer, Pagination, charts and the rest, form messages, and dates and numbers in Mongolian; `mn` comes from the new `sabled/locales` entry. Another language is an object of its own texts, listed by the `Locale` type; what it leaves out stays English. Texts change on the page at once, no provider is needed, and a `locale` or label prop on a component still wins. Without `setLocale` nothing changes.

## 0.9.48

### Patch Changes

- Small controls are easier to hit with a finger. On touch-first screens close and remove buttons, checkboxes, Carousel dots, Rating stars, Slider, ColorPicker, Breadcrumbs and others answer to an invisible area of up to 40px around them and look the same; `--sb-touch` sets its size. NumberInput's buttons and the zoom controls of charts are larger there. Pagination puts your own text for `prevIcon`, `nextIcon` and `formatLabel` into the accessible name.

## 0.9.47

### Patch Changes

- New looks. Button: `gradient`, `dashed` and `link`. Card: `filled`, a quiet block without a line. Tabs: `card`, where the selected tab stands on the line like a folder. Badge: `processing` sends a ring out from the badge while something is live or running. Drawer's `defaultSize` also takes a step such as `"lg"`, as `size` does.

## 0.9.46

### Patch Changes

- Pagination has a short form (`simple`: "2 / 10"), can leave out the page numbers (`showPages`), takes its own icons and page labels (`prevIcon`, `nextIcon`, `dotsIcon`, `formatLabel`), and turns into links with `getHref`, drawn by your router through `renderLink`. Upload picks or drops a whole folder (`directory`), takes files pasted anywhere on the page (`pastable`) and opens a phone's camera (`capture`). Avatar's `color="auto"` picks a colour from the name.

## 0.9.45

### Patch Changes

- Modal, Drawer, Popover and Tooltip take `keepMounted`: the content is hidden, not removed, while closed, so typed text and scroll positions stay. Drawer can be `resizable`, by dragging its inner edge or with the arrow keys (`defaultSize`, `minSize`, `maxSize`, `onResize`, `onResizeEnd`), and `size` also takes pixels. Modal, Drawer and Popover call `afterOpenChange` once their motion has ended. Modal and Drawer take a `closeIcon`, and Modal an `aria-label` for when it has no title.

## 0.9.44

### Patch Changes

- Slider can stand up (`orientation="vertical"`), run the other way (`reverse`), fill from any value (`startPoint`), fill the rest or nothing (`track`), and pick only its marks (`restrictToMarks`). Rating takes `fractions`, `onHoverChange`, `highlightSelectedOnly`, `emptyIcon`, and an icon for each value. Progress splits into `steps`, shows a second value with `valueBuffer`, and moves its stripes with `animated`.

  Fixed: an indeterminate Progress stood still as a full bar, `formatOptions` of Progress did nothing, and `classNames` did not reach the parts of a circular one. A Slider dragged back to where it started kept another value, and one with a fractional `min` rounded its values.

## 0.9.43

### Patch Changes

- Tabs can be closed (`onClose`, `closable`, the Delete key) and added (`onAdd`), and tabs that don't fit are listed in a menu with `overflow="menu"`. `startContent` and `endContent` sit beside the list, and a selected tab out of view scrolls in. Accordion takes your own `expandIcon`, `expandIconPlacement="start"`, and `endContent` on an item for buttons beside its title.

## 0.9.42

### Patch Changes

- `Table` and `DataTable` take `virtual`: only the rows in view are drawn, so 100,000 rows open, scroll, sort and select without delay. Rows and their open details can have different heights, screen readers still hear the full row count, and `Select all` covers rows that aren't drawn.

## 0.9.41

### Patch Changes

- Table and DataTable: `expandedRowRender` opens details under a row (`rowExpandable`, `expandedKeys`, `defaultExpandedKeys`, `onExpandedChange`), `summary` adds lines of totals and `footer` content below the table. `showHeader={false}` hides the column titles but keeps them for screen readers, `rowClassName` styles rows by their data, `onHeaderRow` gives the header row attributes, and `sortDirections` sets the order of the sort button, for the table or one column. A pinned column takes the color of the header and of striped, hovered and selected rows; it used to stay plain.

## 0.9.40

### Patch Changes

- 38b9f95: Dates and numbers are written faster. Each `Intl` formatter is made once and used again, also after the computer moves to another time zone. DatePicker had become slower to draw again in 0.9.35; NumberFormatter, Statistic, Calendar and the other date and number components are faster than before.
- b7c7ba9: Select keeps your place. It opens at the chosen option, also far down a list of 10,000, and the arrow keys go on from there. The highlighted option stays highlighted when `onLoadMore` adds options, when the parent renders again with `options` written inline, and after each choice of a `multiple` Select. It used to jump back to the top.

## 0.9.39

### Patch Changes

- Select: `open` and `defaultOpen` control the list, `renderValue` draws the chosen options your own way (chips, a count), `dropdownHeader` and `dropdownFooter` add content around the options, and `onLoadMore` appends options as the list is scrolled. Checkbox and Radio, and their groups, take an `icon`; Checkbox also takes an `indeterminateIcon`. In long lists of Select, Combobox, Mentions and CommandPalette, only the rows around the ones in view are drawn, so End is quick with 10,000 options. The remove button of Chip is 24px to press, at the same look.

## 0.9.38

### Patch Changes

- Your `className` always wins. A Tailwind utility in `className` or `classNames` now replaces sabled's own class for the same property, on every component and every inner part: `rounded-full` takes the place of the default `rounded-md`, `p-4` of `px-3 py-2`, and `bg-red-500` also of our `hover:` and `lg:` backgrounds. Before, when your own Tailwind build had both classes, Tailwind's class order picked the winner. You need neither `tailwind-merge` nor a trailing `!`. `createComponent` defaults give way to local classes in the same way.

## 0.9.37

### Patch Changes

- Every component went through a stress test: random props, 0 and 10,000 entries, 50 quick open/close rounds in StrictMode, and very long words. What it found is fixed.

  - Select, Combobox, CommandPalette and Mentions draw a long list in parts, so 10,000 options open at once instead of after about a second. Screen readers still hear "5 of 10,000".
  - Combobox, CommandPalette and Mentions scroll the option chosen with the arrow keys into view.
  - `NaN`, reversed limits and zero steps no longer break Slider, Rating, NumberInput, Progress, Meter, Pagination, Splitter, TimePicker and the other number components.
  - Tree and SortableList stay fast with 10,000 entries.
  - Very long words wrap or shorten inside Modal, Drawer, Confirm, Button, Link, Breadcrumbs, Empty, Result, StatCard and the field labels instead of sticking out.
  - QRCode warns instead of throwing when the text is too long, currency and digit options `Intl` refuses fall back, and DrawerForm closes its "Discard changes?" question when it unmounts.

## 0.9.36

### Patch Changes

- Type a date, and more Mongolian:

  - DatePicker takes `editable`: people can type the date as well as pick it. It reads "2026.12.25", "20261225", "12/25", "Dec 25, 2026" or "2026 оны 12-р сарын 25" on Enter or blur. Anything else stays in the field with an error and keeps the form from being submitted.
  - With `locale="mn"`, NumberFormatter, Statistic and NumberInput write "₮ 5,000" and "1.2 сая" in Chrome and Edge too, which have no Mongolian data.
  - With `locale="mn"`, the date components' own words are Mongolian: button names, placeholders, hints. Text you pass still wins.
  - Scheduler's title was still in English in Chrome with `locale="mn"`.

## 0.9.35

### Patch Changes

- Mongolian dates and a `format` prop for date fields:

  - `locale="mn"` now works in Chrome and Edge. They ship without Mongolian data and wrote dates in English ("Dec 25, 2026"); every date component and RelativeTime now write "2026 оны 12-р сарын 25" and "өчигдөр" in all browsers, the same as the server does.
  - DatePicker, DateRangePicker, DateTimePicker, MonthPicker and YearPicker take `format`: a pattern with Day.js tokens such as `YYYY.MM.DD`, `YYYY/MM/DD` or `YYYY оны M-р сарын D`, or a function. The value a form posts stays ISO.

## 0.9.34

### Patch Changes

- cf71e11: Select fills its row like Input and the other fields. It used to be a narrow inline box unless `fullWidth` was set; give it a width with `className="w-48"` to keep it narrow. Text entered in a field is now regular weight (400) instead of medium, as in HeroUI, Ant Design and Mantine.
- f2173ba: Fixes found by running NVDA over twenty components in Chrome and Firefox:

  - `message()` and `notification()` are read out. They were silent, because the toast arrived together with its live region.
  - Calendar, DatePicker and MonthPicker receive the arrow keys, and DatePicker says the date that was chosen.
  - SortableList rows can be picked up and moved in NVDA's reading mode.
  - Combobox says its label and role on focus instead of its first option.
  - The star of a required label is no longer read as "star".

## 0.9.33

### Patch Changes

- ef45742: The light theme's tokens are written once in the shared stylesheet, not twice: every app parses 5 kB less CSS.
- 60f5edd: Keyboard focus is visible again on Tabs, Accordion, Pagination, ScrollArea, Code and Stepper, and on ColorPicker's hex field. Their outline was written but never drawn, because `outline-none` on the same element also switches off the outline's style in Tailwind 4. Slider's thumb now has the same solid ring in place of a faint glow, and an empty Tabs panel is no longer an invisible tab stop.

## 0.9.32

### Patch Changes

- 58e4284: Select shows a chosen value at medium weight, like Input, DatePicker and the other fields; the placeholder stays regular.

## 0.9.31

### Patch Changes

- f24c794: Calendar and Slider accept `onValueChange` as well as `onChange`, so every component with a `defaultValue` takes `onValueChange`. `npm run check:api` now enforces it.
- Docs: a new Integrations page runs React Hook Form + Zod, TanStack Query and Tailwind CSS examples, each tested in Chromium, Firefox and WebKit. Troubleshooting explains why a utility such as `rounded-full` can tie with a class Sabled sets, and when to use the prop or a trailing `!` instead.

## 0.9.30

### Patch Changes

- 4c3b859: Tooltip: Escape pressed while the open delay is still running now cancels the pending open, so the tooltip no longer appears after the user dismissed it (WCAG 1.4.13).

## 0.9.29

### Patch Changes

- Check controlled prop pairs, change callbacks, sizes and variants in CI. The public component API is unchanged.
- Add a TanStack Query team switcher with Tailwind layout to Blocks and test invalid input in the React Hook Form and Zod wizard.

## 0.9.28

### Patch Changes

- 5c915e1: AI eval grows from 3 tasks to 20 real product tasks (sign-up validation, searchable tables, dialogs, date fields that must survive time zones, menus, wizards and more), each graded in a browser for compiling, working and invented API. CI proves every grader accepts its reference answer and rejects known-wrong ones, and the docs publish the results at /ai-eval. FloatingPanel now hands its element to refs after every render.
- The grader runs answers in a browser set east of UTC, so a date sent through `toISOString()` is caught, and reports `compiled`, `interaction` and `invented` for each answer. `npm run report:agent` turns graded runs into the docs table.

## 0.9.27

### Patch Changes

- 414f60a: Docs: guides for moving from Ant Design, MUI and Mantine, a troubleshooting page and best practices, a full create-edit-delete example in Blocks, and keyboard tables for 52 components, each row pressed in Chromium, Firefox and WebKit.
- e3da32b: Opening TimePicker, MonthPicker, DateRangePicker, TreeSelect or Cascader from the keyboard now moves focus into the panel, onto the current month, day, time or tree item, as DatePicker already did. Focus used to stay on the field, because the floating panel handed out its element only once, before it first opened.
- The keyboard-table browser test now pins the element it presses, so a button that renames itself (Open menu → Close menu) or a field that replaces it (Editable) is still checked.

## 0.9.26

### Patch Changes

- 59e180e: Works under a strict Content-Security-Policy: injected style sheets take the nonce of `<meta property="csp-nonce">` (what Vite's `html.cspNonce` writes). Without a nonce, import `sabled/styles.css`. SECURITY.md describes how to report a vulnerability.
- 9c9b8e3: NumberInput reads Arabic, Persian, Devanagari and other digits and the Unicode minus sign, so a field set to `ar-EG` accepts what an Arabic keyboard types. Calendar weekday headers stay distinct in every locale: Arabic showed "ال" for all seven days. Text fields turn the native look off themselves, and Accordion headings take sabled's reset, so a host reset such as antd's reset.css changes nothing on them.
- 1156671: Right-to-left layouts mirror correctly: Slider fills, drags and steps from the right, Pagination and Tree arrows point the reading direction, and the arrow keys of Tabs, Tree, Toolbar, the calendar and PinInput follow what the eye sees. Paddings, margins and close buttons in 22 components use logical sides, so they flip with `dir="rtl"`.
- New tests: user text with script, event-handler, `javascript:` and style payloads renders as text in 19 components and in messages and notifications, on the client and from the server; a strict CSP blocks nothing in Chromium, Firefox and WebKit; every component is screenshot-compared right-to-left; numbers, currency and dates are checked in English, German, Mongolian and Arabic; and the installation page shows how to keep Bootstrap or antd's reset.css from overriding sabled. CI fails on high-severity `npm audit` findings.

## 0.9.25

### Patch Changes

- 9c16c3e: Clear buttons in Cascader, TreeSelect, TimePicker and the other pickers are now 24px targets (WCAG 2.2 2.5.8) with the same look, and Carousel's dots sit 24px apart.
- Every docs component page has a Keyboard table listing what each key does, and a browser test presses every row in Chromium, Firefox and WebKit. New browser tests cover WCAG 2.2 AA: focused controls stay visible below a sticky header, SortableList reorders without dragging, forms keep values after a failed submit, and password and one-time-code fields allow paste and autofill. axe now checks target size on every page.

## 0.9.24

### Patch Changes

- 4142055: Async races. A `Form` whose `onSubmit` or `validate` promise rejects now unlocks for a retry without an unhandled rejection; a rejected `validate` never submits. `Combobox` keeps the same option highlighted when new results (a server search answer) reorder the list, so Enter picks what is highlighted. Tests cover double submit, repeated Enter, unmount during submit and validation, out-of-order validation and late search results.
- befafb1: Server-rendered pages now hydrate without mismatches. A Tooltip, CommandPalette or other portal panel that starts open (`defaultOpen`) used to make React discard the server HTML and render the whole tree again; it now opens in the commit after hydration. RadarChart rounds its points so Node and the browser agree on the last digit. Countdown, Statistic values and RelativeTime, whose server time, time zone or locale can differ from the browser's, no longer log hydration warnings. `npm run check:hydration` hydrates all 182 docs examples from server HTML on React 19 and 18 in CI.
- 19912cd: Phones: on a touch-first screen, text fields use at least 16px, so iOS Safari no longer zooms the page in when a field takes focus (desktop keeps 14px). Side drawers leave a 3rem strip of page beside them on narrow screens, so a tap outside can close them. After a tap in Safari, which does not focus the pressed button, closing a Modal, Drawer or other dialog returns focus to the control that opened it instead of the page. Browser tests now also run on Pixel 7 (Chromium) and iPhone 15 (WebKit) emulation.
- daaf08a: On React 18, closing popovers, dropdowns, menus, selects, date pickers and messages now become inert while they fade out, as they already did on React 19: React 18 dropped `inert={true}` with a warning, so a closing panel could still take a click or focus. `message()` with a `key` no longer warns about a spread `key` on React 18. The unit suite now runs on React 18.3 in CI as well as React 19.
- Every browser test now runs in Firefox and WebKit as well as Chromium, and each docs component page is screenshot-compared in light and dark mode. A pushed `sabled@x.y.z` tag can publish the exact archive CI verified, with npm provenance, once Trusted Publishing is set up on npmjs.com.

## 0.9.23

### Patch Changes

- 2b47991: An app's own Tailwind utilities now always win over sabled's, whatever order the stylesheets load in. sabled's CSS layers now sit inside the `components` layer (`components.utilities` and so on), below the app's `utilities` and above its `base`. Before, when a bundler linked a lazily loaded component's sheet after the app's CSS, sabled's `.hidden` could override an app's `lg:flex`, so `hidden lg:flex` elements stayed hidden until a reload.
- 458ffe0: Input, Textarea and NativeSelect in a plain `<form>` no longer attach a native `input` listener to clear their validation message: their own change handler already clears it, so each field now carries one listener fewer.
- e3787ca: Selecting a row in `Table` or `DataTable` now re-renders only that row instead of every row, which keeps selection instant on large pages (7 component renders instead of 105 on a 100-row page).

  Rows re-render when their own data, selection or the `columns` array changes. If a column's `render` reads state from outside the row, build `columns` inside your component (or include that state in a `useMemo` dependency list) so a new array reaches the table when it changes.

- The home page now also compares a 100,000-row data table (mount, sort, next page, memory) and server rendering with hydration against antd, Mantine, HeroUI and MUI. Each commit now checks that opening and closing floating components (Modal, Drawer, Popover, Tooltip, Dropdown, DatePicker, Select, Tour, message, notification) leaves no DOM, listeners or heap behind, and that typing in a Form, moving through Select options and selecting a DataTable row stay within a fixed number of component renders.

## 0.9.22

### Patch Changes

- 0435f03: Every component now reads at APCA contrast in light and dark mode. The theme changes:

  - Dark mode's darker shades (`-700`, `-800`, `-900`) sit closer to white, so soft and flat status text stays readable.
  - Dark muted text (`default-500`) is `#babac1`.
  - Success is `#15803d` and info is `#0e7490`, both with white text.

  To keep the old hues, set `setTheme({ success: "#16a34a", info: "#0891b2" })`.

- Every public export (188 of them) now has its own size budget, checked on each commit. The sizes are listed at [sabled.vercel.app/bundle-size](https://sabled.vercel.app/bundle-size), and the home page compares bundle size and render time with antd, Mantine, HeroUI and MUI.

## 0.9.21

### Patch Changes

- Form fields show inline validation messages in English or Mongolian based on the page's `lang`. Both `<Form>` and native `<form>` focus the first invalid field. Invalid fields shake briefly unless reduced motion is enabled. Set `errorMessage` to override the default wording.

- Tour keeps the same card on screen as the spotlight moves between steps, including during scrolling and quick reversals. The card and backdrop fade out together and stop accepting clicks immediately. Reduced motion skips the animations.

- A new default theme and three built-in presets.

  - The default theme now uses sabled's brand indigo (`#4f46e5`) as primary with a pink secondary (`#db2777`). Success, warning, danger and info move to crisper hues (`#16a34a`, `#f59e0b`, `#dc2626`, `#0891b2`), and every fill keeps its text at WCAG AA. Shadows are softer, two-layer elevations. Radius stays `md`. To keep the old colours, set them with `setTheme({ primary: "#006fee", secondary: "#9353d3", ... })` or the matching `--color-*` variables.
  - `setTheme({ preset: "rose" | "emerald" | "mono" })` picks a ready-made theme in one line. Each preset sets primary, secondary, their foregrounds and a radius, with separate light and dark values written as CSS `light-dark()`, so a dark subtree gets the dark fills from its own `color-scheme` (2024+ browsers). Options passed next to a preset override it, and `themeVariables` expands presets for SSR and static CSS.
  - Intentional additions to the frozen 0.9.18 API: `ThemeOptions.preset` and the `ThemePreset` type.
  - A selected primary or secondary Switch now draws its thumb in that colour's foreground (white in the default theme), so the thumb stays visible when a theme makes the fill light, as the mono preset does in dark mode.
  - The Theming docs page shows the presets in light and dark side by side and switches them live.
  - Shadow fallbacks are now written on one line, which drops whitespace the minifier kept inside `var()`.

- The full bundle budgets are now 154.3 kB for ESM and 153.9 kB for CommonJS, including the presets, inline validation and Tour motion. Individual component budgets are unchanged.

## 0.9.20

### Patch Changes

- Progress is now announced as a progressbar: it exposes its range, current value and `valueLabel`, takes its name from an `aria-label` you pass, then `label`, then "Progress" (as CircularProgress does), drops the value while indeterminate and marks itself busy. Before, screen readers saw only a plain `div`.
- Fix the Sheet footer's bottom padding: it no longer sets the bottom twice, so the safe-area inset always applies regardless of the host app's CSS order.
- Fix a Carousel race where a dot, arrow or key pressed just after a glide updated the current slide without scrolling to it. The track now skips its scroll only for the exact slide it is already resting on.
- Test hardening for the release candidate, with no API change: Carousel and chart interaction run in Playwright on Chromium, Firefox and WebKit; unit coverage is 89% statements and 85% branches, with CI failing below that floor; and type tests pin the public API (generics, callback values, refs, colour and size unions) so a type-level breaking change fails `typecheck`. The Steps-only size budget rises by 50 B for its press feedback.

## 0.9.19

### Patch Changes

- Freeze the public API at the 0.9.18 surface ahead of the release candidate. `check:api`, its `--update` mode and `check:release` now fail if exports, types, props, defaults or package entrypoints change.
- Add springy micro-interactions without new props: the Switch thumb stretches while pressed, the Slider thumb grows under the pointer and while dragged, Rating symbols pop in one after another, the Checkbox tick springs as it draws, PIN cells lift on focus, Badge counts pop when they change, Progress bars sweep light while filling, Notification icons swing in, the CopyButton check pops, Upload lifts its arrow when a file is held over it, dragged SortableList rows and Kanban cards lift, and stacked avatars rise on hover. Tabs, SegmentedControl and Accordion settle with a soft overshoot.
- Give press feedback to the remaining internal buttons (picker clear buttons, Banner close, NumberInput steppers, calendar navigation, Menubar, Editable, Steps, BarList, SavedViews, chart reset and others). Browser example checks now fail when a library button or link has no motion.
- All new motion uses transform, scale and opacity, and stops under `prefers-reduced-motion: reduce`. Size budgets rise by up to 0.4 kB for the components that use the shared motion styles.

## 0.9.18

### Patch Changes

- Preserve external `aria-describedby` references alongside field hints and validation errors. Keep Switch names separate from descriptions and expose the Select trigger's name on its listbox.
- Show an immediate keyboard focus outline on text, numeric, PIN and selection fields, including underlined and borderless variants. Automatic styles and the optional static stylesheet share the same rule.
- Keep native Select focus callbacks working alongside internal focus state. Step an unfocused NumberInput from its current numeric value without parsing formatted display text.

## 0.9.17

### Patch Changes

- Group native Select options, same-day calendar events and repeated Form values without copying each growing array. Preserve item order, original callback values and the public API.
- Reduce the optional static stylesheet by keeping the final identical utility rule in cascade order. Simplify generated spacing expressions while retaining nested spacing and density overrides. Automatic component styles still require no CSS import.

## 0.9.16

### Patch Changes

- Discard obsolete Form validation when the draft changes or resets. A new validation can start immediately. An earlier attempt cannot release the submit lock on a write already in progress. Controlled and hidden field changes are checked again before submission.

## 0.9.15

### Patch Changes

- Add a read-only stdio MCP server via `sabled mcp`. Inspect the current app, search in English or Mongolian, read typed API examples and check declared prop names. CLI and MCP share the offline reference and suggest corrections for mistyped exports. No new runtime dependencies.

## 0.9.14

### Patch Changes

- Add offline project inspection, API queries, bilingual search and skill diagnostics. Protect locally modified agent skills during updates. Guard confirmation against duplicate submissions and discard late form validation after reset or unmount. Escape dismisses an open Select before its parent dialog. Modal can reopen immediately after its exit.

## 0.9.13

### Patch Changes

- Keep DataTable search drafts local so typing skips rendering page cells until the search is applied. Preserve the order of equal rows when sorting descending in Table and reuse the numeric string comparator. Announce loading, report only the active sort header, and improve visible keyboard focus and touch sorting.

## 0.9.12

### Patch Changes

- Ship static component styles for browser bundlers so Next.js App Router can style server-rendered pages before hydration. Remove existing manual imports of `sabled/styles.css` to avoid duplicate CSS. Node ESM and CommonJS retain the runtime fallback.

## 0.9.11

### Patch Changes

- af034a9: Add typed slot styles, reusable component defaults and custom variants. Support spacing, density, typography, border and shadow settings through runtime and static theme variables.

## 0.9.10

### Patch Changes

- 26c2074: Stack Modal, Drawer and confirm() dialogs correctly: Escape and Tab only act on the top dialog, focus returns inside the dialog below, closing layers are inert while they animate out, Sheet and Tour follow the same stack, Drawer respects reduced motion, and NumberInput stops press-and-hold on window blur or secondary buttons.
- d6024a2: Add `npx sabled skill`, which installs the Sabled agent skill for Claude Code (`.claude/skills`), Codex and OpenCode (`.agents/skills`). The package now carries the skill and a gzipped API reference that always matches its own version.

## 0.9.9

### Patch Changes

- 2a013a2: Share listbox styles, avoid loading row styles for data-only option helpers, and use a single lookup set for multi-select. DatePicker memoizes formatted labels and accepts onValueChange alongside onChange.

## 0.9.8

### Patch Changes

- 1a863ee: Constrain floating fields to the viewport, wrap long Select labels and descriptions, and improve the contrast and touch targets of Combobox and DatePicker actions. Focus rings appear immediately.

## 0.9.7

### Patch Changes

- d4e11a6: Keep closing menus, popovers, calendars and shared floating panels inert. Align press feedback on options and menu items, with immediate keyboard highlights and reduced motion support.

## 0.9.6

### Patch Changes

- 9d8fe88: Select skips disabled options during keyboard navigation and scrolls the active row into view. Closing resets the highlight and makes the exiting list inert.

  Combobox skips disabled search matches, respects text composition and reports the visible popup state to assistive technology.

## 0.9.5

### Patch Changes

- 72712f9: SearchInput now disables its search button with the field. SearchInput, TagsInput, Rating and ToggleGroup respect cancelled keyboard events. TagsInput also preserves tags when Backspace is used during text composition.

  Improve touch targets and focus feedback in input fields, synchronize rating previews with keyboard selection, and respect RTL navigation and disabled groups in ToggleGroup. Share field styles and avoid resize observers on plain inputs.

  Use shared presence motion for messages, keep exits inert, and avoid horizontal overflow on small screens. Keep Select text and backgrounds in sync during theme changes.

  Select preserves numeric zero, supports Delete on a closed non-searchable field, and prevents clearing a disabled field or submitting the form on clear.

## 0.9.4 — Business components (local build)

This archive combines development milestones 0.9.0 through 0.9.4.

- Add FilterBar, SavedViews, DrawerForm, Kanban, Scheduler and FormBuilder. Import exportCSV separately to create a CSV Blob from selected columns and rows.
- DataTable accepts filters and renderPageActions. Filter changes reset pagination and cancel in-flight requests. Editable supports asynchronous onSave and preserves failed edits. Form guards against duplicate submits during async validation.
- Share picker styles and use a single set of Radio variant rules across colors. Radio fills, shadows and focus rings have changed.
- Add bilingual documentation, a local order workflow, and standalone TypeScript examples for the new components.

## 0.8.4 — Chart interactions and playground consistency

- Improve narrow layouts for Transfer and EventCalendar, respect explicit Steps orientation and align Toolbar separators. Restore Sidebar and AppShell transitions and match LoadingOverlay to rounded cards.
- AppShell supports optional mobileNav with four primary destinations and a More disclosure. Fixed narrow navigation previews, Menubar touch switching and desktop table layouts.
- Keep tooltips visible for 300 ms between heatmap cells, funnel stages and scatter points. Radar axes now respond across the nearest sector.
- Smooth chart transitions, highlight series from the legend and use chart-shaped loading placeholders with reduced motion support.
- Standardize docs playgrounds with switches for toggles and vertical layouts, compact chips for choices and synchronized code previews.

## 0.8.3 — Charts

The 0.8.0–0.8.2 entries below describe development milestones included in this archive.

- Reuse accessible tables and scatter marks while inspecting points. Import individual charts or exportChart without a charting dependency.
- Brotli sizes in kB for isolated imports including styles — Button 5.31, LineChart 5.97, StackedBarChart 5.97, ScatterChart 4.72, RadarChart 4.49, Heatmap 4.26, FunnelChart 4.07, GaugeChart 4.16. The export helper alone is 609 B.
- Total ESM grew from 137.78 to 141.19 kB and CommonJS from 137.67 to 141.21 kB. The combined budgets increased from 139 to 143 kB. Button and LineChart budgets remain unchanged.
- For large data, set a visible range. Each visible data row is available to assistive technology, so an unbounded 10,000-point plot can still be expensive to mount. SVG and PNG exports contain the plot, not the surrounding HTML controls.

## 0.8.2 — Interaction and accessibility

- Support keyboard navigation, touch, resettable start and end sliders, toggleable series, reduced motion and screen-reader tables. Test all 13 chart pages across Chromium, Firefox and WebKit.
- Include bilingual docs, interactive playgrounds, standalone TSX examples and export actions.

## 0.8.1 — Data handling

- Keep separate positive and negative stack totals, support missing heatmap cells and avoid division by zero for empty funnels and equal gauge bounds.
- Ignore non-finite scatter coordinates, preserve duplicate points and avoid overflowing signed axis spans.

## 0.8.0 — Chart expansion

- Add StackedBarChart, ScatterChart, Heatmap, RadarChart, GaugeChart and FunnelChart.
- Add custom tooltips, loading and error states, visible ranges and an optional browser-side exportChart helper.

## 0.7.3

- Reset DataTable to page one when page size changes. Preserve selections on other pages.
- Keep chart tooltips visible after a tap and respect keyboard-driven activation. Wrap long legends on small screens.
- Generate installation commands from the package version and render standalone examples on the server during CI.

## 0.7.2

### Breaking changes from 0.7.1

- Use the current 0.7 prop names. For example, replace `isLoading` with `loading`, `isDisabled` with `disabled`, and `isOpen` with `open`. Use short sizes. See the migration page for field, variant and item mappings.
- Use `Select native` with Select options in place of the separate NativeSelect export. Replace Sparkline's area flag with the line or area variant.
- Check the migration guide before upgrading. Use variant and radius for message options.

### Features

- LineChart, AreaChart, BarChart and CompositeChart use responsive SVG, accessible data tables and keyboard inspection. Missing values break the line.
- DataTable supports controlled column visibility, widths, one pinned column and actions on selected keys.

- DataTable adds abortable, server-driven pagination, sorting and search. Pass a stable loadPage function. Selection works across pages with stable row keys.
- Button uses a visible outline and lighter shadows. Press timing, focus colour and DataTable spacing can be customized with CSS properties.

## 0.7.1

### Patch Changes

- 7f3e4eb: Custom fields now behave like native ones inside a `<Form>`:

  - `required` works on Combobox, Autocomplete, DatePicker, TimePicker, DateTimePicker, MonthPicker, DateRangePicker, ColorInput, Cascader, TreeSelect, TagsInput and PinInput: an empty one blocks the submit and shows its message, like Input and Select already did. PinInput also shows the Form's errors.
  - Reset (`type="reset"` or `form.reset()`) puts every custom field back to its default, not just the native inputs.
  - NumberInput submits the plain number (`1000`, not `1,000`), and an empty single TreeSelect submits `""` instead of leaving its name out.
  - A disabled field is left out of the submitted values, like a disabled native input.

- ThemeToggle turns off the default view-transition cross-fade only while it switches the theme. Before, importing it turned the fade off for every view transition in the app, such as route changes.

- README on npm: no emojis, current component count and sizes, the SSR stylesheet marked optional, and a logo that follows npm's light and dark mode.

## 0.7.0

### Minor Changes

- c8db91c: Over 100 components: every component from Waves A to D of the roadmap ships in this release, each with forwardRef, `classNames`, SSR support, axe checks in light and dark, and a docs page.

  - Layout and typography: Stack, Flex, Grid, Container, Center, Space, AspectRatio, ScrollArea, Splitter, Affix, AppShell, Masonry, Text, Heading, Link, Kbd, Code, Blockquote, Mark, List, VisuallyHidden.
  - Buttons and form: CloseButton, CopyButton, Toggle, ToggleGroup, SegmentedControl, FloatButton, SearchInput, PinInput, TagsInput, Editable, Rating, Combobox, Autocomplete, Mentions, TreeSelect, Cascader, Transfer, TimePicker, DateRangePicker, DateTimePicker, MonthPicker, YearPicker, ColorPicker, ColorInput, AngleSlider, Dropzone, FileButton, SignaturePad.
  - Data display: StatCard, Sparkline, BarList, DonutChart, VirtualList, InfiniteScroll, SortableList, Descriptions, Statistic, Countdown, Timeline, Image, ImageGroup, Lightbox, Carousel, EventCalendar, QRCode, Marquee, Watermark. Charts share a palette checked for colour-blind separation (`--sb-series-1..8`) and include data tables for screen readers.
  - Navigation: Breadcrumbs, Navbar, Sidebar, Menu, NavLink, Anchor, CommandPalette, ContextMenu, Menubar, Burger, Stepper.
  - Feedback and overlay: Banner, Result, Popconfirm, AlertDialog, HoverCard, LoadingOverlay, Overlay, CircularProgress, RingProgress, Meter, Sheet, Tour.
  - Utility: Collapse, Transition, Portal, FocusTrap, ClickOutside, ThemeToggle, Highlight, Truncate, Spoiler, Toolbar, Pill, NumberFormatter, RelativeTime, ErrorBoundary.
  - Empty has eight built-in `preset` pictures.
  - Message has a Sonner-style `stack` mode.
  - New `sabled/hooks` entry (also exported from `sabled`): useDisclosure, useMediaQuery, useReducedMotion, useDebouncedValue, useDebouncedCallback, useThrottledCallback, useLocalStorage, useHotkeys, useClickOutside, useIntersection, useResizeObserver, usePagination, plus the hooks the components use (useControllable, useFocusTrap, useDismiss, useFloating, usePresence, useLatest, useClipboard).

  Fixes:

  - Message at a bottom position puts the newest message at the edge, as top positions do.
  - Coloured text no longer gets darker in dark mode (the colour scale flips there). Link `color="primary"` uses step 700, keeping 4.5:1 contrast on dark cards.

- 915dbf3: Select, fields, calendar and chart polish.

  - `<Select native>` renders the browser's own select with the same field look (system picker on phones, optgroups from `group`). `NativeSelect` is deprecated in its favour.
  - Input, Textarea, Select, DatePicker and NumberInput share one variant set: `filled`, `faded`, `outlined`, `underlined` and `borderless`.
  - Calendar, DatePicker and DateRangePicker: press the month title to pick a month, then a year, so a date years back is a few presses away.
  - AppShell gains `height` and sticky columns: the header and sidebar stay in place while the content scrolls. Sidebar puts its collapse toggle on the edge and centres the collapsed rail.
  - TreeSelect in single mode opens a parent on press instead of picking it; `selectableParents` opts back in. Tree gains `selectBranches`.
  - DonutChart (`variant` donut, pie or semi), BarList (`variant` tinted or line, `showPercent`) and Sparkline (`variant` area, line or bar, `curve="smooth"`) take a `palette` and animate in. DonutChart no longer clips the hovered slice.
  - TagsInput tags stay visible on the field's hover colour; AngleSlider text can't be selected while dragging; nested Menu and NavLink items open with a height animation; hover states in Cascader, TimePicker, Pill and SignaturePad ease instead of snapping.

- 6d757a0: Carousel: Swiper-style options. `effect` (`slide`, `fade`, `cards`, `coverflow`; the stacked ones follow a mouse or finger drag), `pagination` (`dots`, `dynamic`, `fraction`, `progress`, `none`), `breakpoints` measured on the carousel's own width, fractional and `"auto"` `slidesPerView`, `centered`, `freeMode`, `mousewheel`, `thumbnails`, `arrows="hover"` and an autoplay ring that fills until the next slide. Arrows, dots and thumbnails share the press feel; vertical carousels take their height from `className`. `dots={false}` still works.
- 2024b0d: Feedback from real use:

  - One press feel for everything that can be pressed: buttons, icon buttons (close, burger, copy, theme toggle), chips, tabs, pagination, toggles, segmented controls, calendar days, pressable cards and avatars. A full-width Button now sinks about 4px like a short one instead of shrinking by 20px.
  - CommandPalette: a command's `shortcut` (e.g. `"mod+n"`, `"?"`) now runs it from anywhere on the page and is shown in the reader's platform style (⌘N / Ctrl+N). Shortcuts match the physical key, so they also work on Cyrillic and other layouts. Plain keys never fire while typing in a field. New `shortcutScope` limits shortcuts to focus inside an element; `commandShortcuts={false}` turns command shortcuts off. `useHotkeys` / `matchHotkey` share the same matching.
  - Tree: a press on a row with children opens or closes it, as in MUI and most file trees. `expandAction="doubleClick"` or `false` (arrow only) keeps the old behaviour.
  - message(): the `action` button sits at the right end of the message. notification(): actions align to the right.
  - SearchInput no longer shows the browser's own clear button next to the sabled one.
  - Editable no longer wraps short text onto two lines.
  - Dark theme: `background` is #0b0b0d instead of pure black, so Navbar and other page-level surfaces sit on dark pages without looking like holes.

### Patch Changes

- 53e513a: Fixes found while building a real admin dashboard with sabled:

  - Dark mode: light shades (`bg-danger-50` and friends) now mix towards the dark surface instead of black, so they no longer look darker than the panel they sit on. Invalid and coloured filled fields use a see-through tint, so the error shows in the field, not only in the text under it.
  - `notification` with an `action` (e.g. "Undo") stays 10 s by default instead of 4.5 s, so there is time to reach the button. An explicit `duration` still wins.
  - Steps (horizontal) stayed vertical in apps whose own Tailwind sheet has `.flex-col`; responsive classes now use split ranges (`max-sm:` / `sm:`). Same fix for Modal `placement="top"`.
  - Tabs (vertical), RadioGroup and the notification stacks no longer put two classes for the same property on one element.
  - `SelectOption` is exported, so option lists can be typed.

- 599c643: Motion and form-control polish:

  - Popover, Dropdown, Select, DatePicker and Tooltip animate out as well as in, and follow their trigger while the page scrolls instead of catching up afterwards. Tooltip flips to the other side when there is no room.
  - Select: `searchable` types into the field itself (no second input in the list); a `loading` Select can't be opened or picked from.
  - Checkbox has its own box with a drawn-in tick and an indeterminate dash, and the label is centred on it. Table row selection uses it too, with a matching radio for `selectionMode="single"`.
  - Switch: thumb icons and the loading ring stay visible in dark mode; the track grows to fit its text.
  - Radio: the label sits closer to the control.
  - Message: `showProgress` is a thin bar that runs and pauses on hover; `action` renders as a small button. `bordered` is deprecated, use `variant="outlined"`.
  - Skeleton: `circle` is deprecated, use `radius="full"` with a square size.
  - Tabs keep their indicator in place when `fullWidth` changes, and the list only spans the row with `fullWidth`. Pagination slides the active page highlight. Tree rows grow and fold when opened and closed.
  - Textarea follows the resize handle without lag. Upload in picture mode shows thumbnails at a usable size, including for images added while the list was in text mode.

- f1135ad: Fixes found while building a second example app (projects, wizard, tour):

  - `fullWidth` fields (Input, Textarea, DateRangePicker and the other framed fields) no longer add `w-full` when you pass your own `w-*` class, so `className="w-72"` works.
  - AvatarGroup takes its size from the avatars inside when `size` isn't set, and overlaps them by the right amount for each size.
  - Menu and NavLink items without `href` render a `<button>`, so they can be reached with Tab and picked with Enter.
  - AppShell renders its sidebar as an `<aside>` (labelled "Sidebar"), so a `<nav>` inside it, such as Menu, stays the page's main navigation landmark.
  - Modal: the header and footer use the panel colour instead of a faint gradient, and the open and close motion takes 200 ms instead of 300–400 ms.
  - `Select native` is as tall as the other fields in the same row.
  - Deprecation warnings from Dropdown and Table name the component you used, not an internal one.
  - BarList has a new look: every row gets a faint track so short bars still read, bars fill with a soft gradient, link rows show an arrow on hover, and values and tracks line up in one column across rows.
  - DonutChart, Sparkline and StatCard match the new BarList: the DonutChart legend lines up value and share in columns (bottom legends show the share), bar sparklines fade towards the base, the last point has a soft halo, and StatCard puts the sparkline beside the number with the change on its own line, so nothing wraps in narrow cards.

- bb15464: Carousel: a mouse can drag the slide track (touch and trackpads still scroll natively), the dots no longer flick through every slide while a dot or arrow press glides to its target, and slide borders and shadows at the edges are no longer cut. Message: with an `action`, the toast gets room and the button sits at the end, on one line with the text and the close button.
- 43619b1: Carousel: `loop` on the slide effect now goes round seamlessly through hidden copies at both ends instead of rewinding past every slide, mouse drags carry on round, and a `freeMode` throw coasts on and slows down with the drag's speed. Message: stacked messages arrive, leave and fan out without jumping.
- 880ace1: Carousel: on the slide effect the dots, dynamic dots and progress bar follow the track as it is dragged or scrolled, morphing between slides instead of jumping at the halfway point, and glide when a slide is chosen.

## 0.6.0

### Minor Changes

- a242cbe: The older components catch up with antd and HeroUI.

  - Card, Avatar, Badge, Progress, Spinner and Select forward their ref.
  - Card: `title`, `extra`, `cover`, `loading` and `disabled`. `onClick` now receives the event.
  - Avatar: `icon` and `getInitials`. A new `src` is tried again after an earlier image failed, and initials handle extra spaces.
  - Spinner: `classNames`.
  - Textarea: `clearable` / `onClear`. With `maxRows` it grows with the text between `minRows` and `maxRows`. `label`, `description` and `errorMessage` accept nodes.
  - RadioGroup: an `options` list and `onValueChange`.
  - Select: `onValueChange`, `onOpenChange`, `maxTagCount`, and Home/End in the list.
  - confirm(): `title` and `content` accept nodes. New `maskClosable` and `showCancel`.
  - message(): `key` updates a message that is already showing instead of adding another.
  - Every component that renders an element now forwards its ref: Accordion, Calendar, DatePicker, Pagination, Slider, Steps, Tabs, Tree, Upload, Modal and Drawer (to the dialog), and the Avatar, Button, Checkbox and Radio groups.
  - Checkbox takes its label from `children`, like Radio and Switch. Before this, `<Checkbox>Label</Checkbox>` broke server rendering.
  - CheckboxGroup: an `options` list and `onValueChange`.
  - Button and notification(): `classNames`.
  - Reduced motion now covers every component: transitions and entrance animations finish at once, while loading spinners keep turning.

- 51c8000: Variant names follow MUI and Ant Design. Old values still work until 1.0 and warn once in development; the look doesn't change.

  | Where                                                                                                    | Old (deprecated)                     | New                          |
  | -------------------------------------------------------------------------------------------------------- | ------------------------------------ | ---------------------------- |
  | Button, ButtonGroup, Badge, Chip, Card, Alert, Accordion, Tabs, Pagination, Progress, Tooltip, confirm() | `bordered`                           | `outlined`                   |
  | Input, Textarea, NumberInput, DatePicker                                                                 | `flat`, `bordered`                   | `filled`, `outlined`         |
  | Select                                                                                                   | `standard`, `ghost`                  | `underlined`, `borderless`   |
  | Radio, RadioGroup                                                                                        | `bordered`, `soft`, `outline-filled` | `outlined`, `light`, `solid` |

  Radio's `soft` and `outline-filled` looked almost the same as `light` and `solid`, so they now render as those. Input's default variant is `filled` (same look as before). `flat` on Button, Chip and the other non-field components keeps its name.

- 3ef2aa6: Prop names now follow HTML and the most used React libraries (MUI, Ant Design, Mantine, Radix, Chakra): boolean props have no `is` prefix. The old names still work until 1.0 and log one warning per prop in development, never in production.

  | Old (deprecated)                                                        | New                                                     |
  | ----------------------------------------------------------------------- | ------------------------------------------------------- |
  | `isDisabled`, `isRequired`, `isReadOnly`, `isInvalid`                   | `disabled`, `required`, `readOnly`, `invalid`           |
  | `isLoading`, `isClearable`, `isOpen`                                    | `loading`, `clearable`, `open`                          |
  | Switch `isSelected`, `defaultSelected`                                  | `checked`, `defaultChecked`                             |
  | `isCompact`, `isStriped`, `isBordered`, `isClosable`, `isVisible`       | `compact`, `striped`, `bordered`, `closable`, `visible` |
  | Card `isHoverable`, `isPressable`, `isBlurred`, `isFooterBlurred`       | `hoverable`, `pressable`, `blurred`, `footerBlurred`    |
  | Button `isIconOnly`, ButtonGroup `isAttached`, AvatarGroup `isGrid`     | `iconOnly`, `attached`, `grid`                          |
  | Badge `isDot`, `isInvisible`, `isOneChar`                               | `dot`, `invisible`, `oneChar`                           |
  | Progress `isIndeterminate`, Skeleton `isLoaded`, Table `isHeaderSticky` | `indeterminate`, `loaded`, `stickyHeader`               |
  | Select and Checkbox `error`, `helperText`, `errorText`                  | `invalid`, `description`, `errorMessage`                |
  | message() `rounded`                                                     | `radius`                                                |
  | `size="small" / "medium" / "large" / "xlarge"`                          | `size="sm" / "md" / "lg" / "xl"`                        |
  | `isDisabled` on items (Dropdown, Tree, Steps, options)                  | `disabled`                                              |

  `isDateUnavailable` keeps its name: it is a function, not a flag. Modal and Drawer take `open` instead of the required `isOpen`.

### Patch Changes

- Visual fixes found in a review of every docs page:

  - Input: an icon or prefix (`startContent`, `endContent`) no longer covers the text. The padding follows the adornment's real width, so `https://` or a unit fits too.
  - Underlined fields (Input, Textarea) no longer draw a box when focused.
  - Select looks the same as Input: same variants, colours, heights (32/40/48 px) and label. Its default variant is now `filled`, like Input, so the two line up in a form. It is no longer narrower than its label when the placeholder is short.
  - Primary and secondary text on tinted backgrounds (flat, faded, outlined, ghost and light variants, and Avatar initials) meets WCAG AA contrast in dark mode, and success/warning flat buttons do in light mode.
  - Loading spinners in Button, Switch and message() keep their gap whatever CSS the page loads; Tooltip, Tabs, Steps, Radio and DatePicker no longer combine classes that fight over the same edge, which could change their look depending on the app's own Tailwind CSS.

## 0.5.0

### Minor Changes

- 3493f32: New components: Divider, Skeleton, Chip, Alert, Empty and Switch. Each is its own module with its own styles, so importing one doesn't pull in the others.
- 488bfb3: New components: Tabs, Accordion, Pagination, Popover and Dropdown. Keyboard support follows the WAI-ARIA tabs, accordion and menu patterns, and Popover and Dropdown flip and stay on screen.
- 16c2bea: New components: Drawer, NumberInput, Slider and Upload, plus the imperative `notification()` API (no provider). NumberInput steps with the keyboard and formats with Intl; Slider supports ranges, marks and formatted values; Upload validates files, reports progress, retries and accepts drag and drop.
- e7183e6: New components: Form, Table, DatePicker (with a standalone Calendar), Steps and Tree, plus CheckboxGroup, AvatarGroup and ButtonGroup.

  - Form validates on submit using the browser's own checks, shown as field messages, plus your `validate()` and server `validationErrors`; it focuses the first problem and submit buttons show loading during an async `onSubmit`. Fields read their error by `name`; custom fields can use `useFormField()`.
  - Select gains `name`, `isRequired` and `errorMessage`; RadioGroup's `isRequired` now reaches its radios.
  - Avatars that show initials are named for screen readers, and success/warning initials meet contrast.

## 0.4.2

### Patch Changes

- 5f9a72f: Badge: `max` caps numbers (`max={99}` shows "99+"), and `showZero={false}` hides a zero count (it is shown by default, as before). Checkbox: `label` accepts any React content (e.g. a sentence with a link), not only a string.
- 6622205: Button: `isIconOnly` for square icon buttons, `isLoading` (alias of `loading`), and `href` (with `target`/`rel`) to render a link styled as a button. A disabled or loading link loses its `href`, gets `aria-disabled` and leaves the tab order. `target="_blank"` gets `rel="noopener noreferrer"` by default.
- dff5a21: Input: `type="password"` fields get a show/hide button (`aria-pressed`, turn off with `showPasswordToggle={false}`), and `showCharCount` with `maxLength` shows "12/50" under the field, like Textarea. New `passwordToggle` and `counter` slots for `classNames`.
- 558f205: Modal: `placement` ("center" or "top"), `scrollBehavior` ("inside" scrolls the body, the default; "outside" lets the whole overlay scroll for long content), `backdrop` ("blur", the default; "opaque"; "transparent"), and `title` accepts any React content.
- d59d4fc: Spinner: now announced to screen readers (`role="status"`, named "Loading" unless it has a visible `label`; change with `aria-label`). It can wrap content like antd's Spin: `<Spinner spinning={loading}>…</Spinner>` dims the content, makes it inert and centres the spinner over it. `delay` waits before showing, so quick loads don't flash a spinner.
- 2190c62: Tooltip: controlled `isOpen` / `defaultOpen` / `onOpenChange`, `trigger` ("hover" = hover + keyboard focus, the default; "focus"; or "click" to toggle, closing on a press outside), and `offset` (gap in px). Escape now closes an open tooltip (WCAG 1.4.13).

## 0.4.1

### Patch Changes

- cf35921: New `classNames={{ slot: "..." }}` prop to style the inner parts of a component (HeroUI-style), e.g. `<Input classNames={{ label: "uppercase", input: "font-mono" }} />`. Slots: Input/Textarea (base, label, inputWrapper/textarea, input, startContent, endContent, clearButton, helper, counter), Select (base, label, trigger, value, listbox, option, helper), Checkbox, Radio, RadioGroup, Card (header, body, footer), Modal (backdrop, base, header, title, closeButton, body, footer), Avatar, Badge, Progress, Tooltip (base, content, arrow), and `confirm()` / `message()` options. Modal also gets a `className` prop. Slot types are exported (`InputSlot`, `SelectSlot`, ...).
- 46ecbfc: Imperative APIs share one React root: `message()` and `confirm()` used to create a separate React root per message/dialog; they now render as portals from a single host. Page scroll locking is shared by Modal and confirm (nested overlays unlock only when the last one closes) and compensates for the scrollbar width, so the page no longer jumps sideways when a dialog opens.
- 87bfb6c: Server rendering: new optional `sabled/styles.css` with every stylesheet in one file. Import it once (e.g. in Next.js `app/layout.tsx`) to have styles in the server HTML without a flash of unstyled content; the runtime injector detects it and stands down, so nothing is added twice. Without it, nothing changes.
- 61bd552: Inputs: new `onValueChange` on Input, Textarea (text) and Checkbox (checked boolean), and `onClear` on Input. The Input clear button now sends a real change event (it used to pass a fake `{ target: { value: "" } }` object, so `e.target.name` was undefined) and returns focus to the field.

## 0.4.0

### Upgrading from 0.3

No code changes are required; old prop names keep working. Things you may notice:

- **Your page is no longer reset.** 0.3 injected Tailwind's global preflight. If your app relied on it (e.g. unstyled headings or lists), add your own reset.
- **Components use the system font** (`--sb-font-family` to change it) instead of inheriting whatever preflight set.
- **Success / info solid fills have black text**, and the default danger color is `#e11d48`, for readable contrast. Restore with `--color-success-foreground: #fff` etc.
- **Dark mode is opt-in** with `class="dark"` on `<html>`; nothing changes unless you add it.
- **`confirm()` returns a promise** (callbacks still work), and `onConfirm` runs on click (not after the closing animation).
- Browsers: styles need `color-mix()` and `@property` (Chrome/Edge 111+, Safari 16.4+, Firefox 128+).

### Minor Changes

- 960ccef: Readable default colors (WCAG AA): `success` and `info` solid fills now use black text (white on the default green/cyan was about 2.2:1), and the default `danger` is `#e11d48` (white text 4.7:1, was 4.1:1 on `#f31260`). The Select placeholder is darker on the filled variant. Override `--color-*-foreground` or use `setTheme({ foreground })` to keep the old look.
- 8d16651: Consistent props across components (old names keep working): `size` accepts `sm`/`md`/`lg` on Select, Checkbox, Message and Modal (plus `xl` on Modal); Select gains `secondary`, Checkbox gains `secondary` and `warning`, Spinner gains `secondary`; `isDisabled` works on Button, Checkbox, Select and RadioGroup, and `isInvalid` on Checkbox and Select. New exported types: `SbColor`, `SbSize`, `CheckboxProps`, `CheckboxSize`, `CheckboxColor`.
- 6d9bbc4: `confirm()` now returns `Promise<boolean>` (true = confirmed, false = cancelled/Escape/closed). `onConfirm` may return a promise: the confirm button shows a spinner (Cancel is disabled) until it settles, and a rejection keeps the dialog open. New `afterClose` prop on `<Confirm>`.
- 4950d32: Message: new `message.loading()`, `message.update(id, patch)` and `message.promise(promise, { loading, success, error })`. Ids returned by `message.*()` are now always the real id (queued messages used to return a guess). `dismiss`, `dismissAll` and `clear` close messages without firing `onDismiss`, and also drop queued messages. Error messages are announced with `role="alert"`, others with `role="status"`.
- 912fe6a: Styles no longer reset your page. The injected stylesheet used to include Tailwind's global preflight, which restyled the host app (heading sizes, list bullets, link underlines, body margin, native buttons and inputs). It now resets only sabled's own elements (marked with an `sb` class). Components use a system font stack by default; set `--sb-font-family` to change it.
- 643b90f: Add `setTheme()` and `resetTheme()`: change colors, foregrounds, corner radius (`none`/`sm`/`md`/`lg`), font and light/dark mode at runtime, for the whole page or one element (`target`). No provider needed.
- 00f2630: Theme tokens and dark mode. New semantic color tokens (HeroUI-style): `primary`, `secondary`, `success`, `warning`, `danger`, `info` with `-foreground` and `-50`…`-900` shades derived from the base color (override `--color-primary` and every shade follows), plus `default-50`…`-900`, `background`, `foreground`, `content1`…`content4` and `divider`. All components use them. Dark mode is opt-in: add `class="dark"` or `data-theme="dark"` to `<html>` or any ancestor. Solid success/warning/danger fills now use the token base colors, so they follow your theme.
- f7ed7d1: Tree-shakeable build. The ESM build (`exports.import`, `module`) now has one file per module and each component injects only its own CSS, plus a small shared base stylesheet once: `import { Button } from "sabled"` ships about 4.9 kB (brotli) instead of the whole library (about 20 kB before). `require("sabled")` still gets a single CommonJS bundle. Every module carries `"use client"`. Generated `.d.ts` files no longer contain CSS imports (which broke TypeScript with `noUncheckedSideEffectImports`). Styles target browsers with `color-mix()` and `@property` support (2023+).

### Patch Changes

- f36b809: Accessibility and stability fixes: clickable `Avatar` and pressable `Card` are now keyboard buttons (focusable, Enter/Space); Select options respond to Enter/Space when focused and the Select label is a plain element named via `aria-labelledby`; Radio no longer sets the unsupported `aria-invalid` on each radio (the group carries it); Modal/Confirm backdrop clicks use a separate backdrop element; Modal and Message no longer restart timers or animations on unrelated re-renders.
- 2b5b8fb: Avatar: `isBordered` now draws a visible ring in the avatar's color (it was a white ring, invisible on white backgrounds).
- bd41661: Badge: `content=""` now renders a small dot (e.g. an online indicator), and `isOneChar` is implemented (equal width and height for single characters or icons).
- c722e70: Button: rewritten ripple. The wave now starts on press, grows smoothly from the press point to cover the whole button, uses the button's text color (so it fits every color, variant and dark mode) and fades out. Rapid clicking no longer re-renders the button or piles up waves: at most three are alive and older ones fade quickly. Keyboard presses ripple from the center; `prefers-reduced-motion` turns it off. The hover zoom was removed; the press scale is subtler.
- be656d0: Checkbox: the `color` prop now actually colors the checkbox (uses `accent-color`; native checkboxes ignored the previous `text-*` classes and always showed the browser's blue).
- b6b33ef: Tooltip: `closeDelay` is now applied (the tooltip stays open that long after the pointer leaves, and re-entering keeps it open). Message: `onDismiss` now fires when the user closes a message with the close button (`onClose` still fires for every close).
- a3f0efa: Modal and confirm(): keyboard and screen-reader support. Focus moves into the dialog when it opens (Cancel for `type: "danger"` confirms), Tab stays inside it, and focus returns to the opener on close. The confirm dialog now has `role="dialog"`, `aria-modal`, a label and description, and an accessible close button.
- a8f255b: Input / Textarea (flat variant): a visible border now marks the focused field. Flat fields also get a transparent 2px border at rest, so they line up in height with the bordered variant.
- cad02a8: Internal: move the safelist from the unused-looking `tailwind.config.js` into `@source inline()`, remove a dead Tooltip helper, and use a non-throwing RadioGroup context lookup in Radio. No public API changes.
- efad6c8: Select and Tooltip: the dropdown list and the tooltip are now rendered in a portal on `document.body` and positioned against their trigger (following scroll and resize), so they are no longer cut off inside cards, tables, modals or any `overflow: hidden` container. Tooltip also sets `aria-describedby` on the child element itself (the element that receives focus), so screen readers announce it.
- aea52e8: Progress: `showValueLabel` / `valueLabel` now show the value on linear progress bars even when no `label` is given.
- e7d6012: Tooltip: the arrow now matches the tooltip's color and variant and is drawn as a clean triangle (it was a mis-colored outlined diamond). The `bordered` variant now has a solid surface instead of a see-through background.
