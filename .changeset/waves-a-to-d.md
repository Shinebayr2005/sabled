---
"sabled": minor
---

Over 100 components: every component from Waves A to D of the roadmap ships in this release, each with forwardRef, `classNames`, SSR support, axe checks in light and dark, and a docs page.

- Layout and typography: Stack, Flex, Grid, Container, Center, Space, AspectRatio, ScrollArea, Splitter, Affix, AppShell, Masonry, Text, Heading, Link, Kbd, Code, Blockquote, Mark, List, VisuallyHidden.
- Buttons and form: CloseButton, CopyButton, Toggle, ToggleGroup, SegmentedControl, FloatButton, SearchInput, PinInput, TagsInput, Editable, NativeSelect, Rating, Combobox, Autocomplete, Mentions, TreeSelect, Cascader, Transfer, TimePicker, DateRangePicker, DateTimePicker, MonthPicker, YearPicker, ColorPicker, ColorInput, AngleSlider, Dropzone, FileButton, SignaturePad.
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
