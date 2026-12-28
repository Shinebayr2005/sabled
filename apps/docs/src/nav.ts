// Single source of truth for the docs: sidebar, routes, page headers,
// prev/next links and search all read from here.
import { lazy, type ComponentType, type LazyExoticComponent } from "react";

export interface DocPage {
  /** Old hash id (`/#button`), also the last path segment. */
  id: string;
  title: string;
  path: string;
  description: string;
  /** Component name in props.json, for search. */
  component?: string;
  /** What the import line shows, when it is not the title (e.g. a function). */
  importName?: string;
  /** Library source folder, for the "Source" link. */
  source?: string;
  Page: LazyExoticComponent<ComponentType>;
}

export interface DocGroup {
  title: string;
  pages: DocPage[];
}

const c = (
  id: string,
  title: string,
  description: string,
  load: () => Promise<{ default: ComponentType }>,
  component = title,
): DocPage => ({
  id,
  title,
  path: `/components/${id}`,
  description,
  component,
  importName: id === "confirm" || id === "message" ? id : undefined,
  source: `packages/sabled/src/components/${id}`,
  Page: lazy(load),
});

export const groups: DocGroup[] = [
  {
    title: "Getting started",
    pages: [
      {
        id: "introduction",
        title: "Introduction",
        path: "/docs",
        description:
          "Browse React components by task, try an interactive form and copy TypeScript examples for your project.",
        Page: lazy(() => import("./pages/Introduction")),
      },
      {
        id: "installation",
        title: "Installation",
        path: "/installation",
        description:
          "Install Sabled UI with npm, pnpm or Yarn, then render your first React component in Vite or Next.js.",
        Page: lazy(() => import("./pages/Installation")),
      },
      {
        id: "theming",
        title: "Theming",
        path: "/theming",
        description:
          "Change colors, corner radius and light/dark mode at runtime without a provider or rebuild.",
        Page: lazy(() => import("./pages/Theming")),
      },
      {
        id: "languages",
        title: "Languages",
        path: "/languages",
        description:
          "Put every built-in text of Sabled UI, and its dates and numbers, in your language with one call.",
        Page: lazy(() => import("./pages/Languages")),
      },
      {
        id: "bundle-size",
        title: "Bundle size",
        path: "/bundle-size",
        description:
          "The size of every Sabled UI component after Brotli, JS and CSS apart, with the budget each commit checks.",
        Page: lazy(() => import("./pages/BundleSize")),
      },
      {
        id: "blocks",
        title: "Blocks",
        path: "/blocks",
        description:
          "Copy a working dashboard, CRUD table, sign-in form or settings panel into your app.",
        Page: lazy(() => import("./pages/Blocks")),
      },
      {
        id: "integrations",
        title: "Integrations",
        path: "/integrations",
        description:
          "Use Sabled UI with React Hook Form and Zod, TanStack Query and Tailwind CSS: tested, copyable examples.",
        Page: lazy(() => import("./pages/Integrations")),
      },
      {
        id: "migration",
        title: "Migration",
        path: "/migration",
        description:
          "Move a React app from Ant Design, MUI or Mantine to Sabled one screen at a time, with a prop-by-prop map.",
        Page: lazy(() => import("./pages/Migration")),
      },
      {
        id: "troubleshooting",
        title: "Troubleshooting",
        path: "/troubleshooting",
        description:
          "Fix overridden styles, CSP, duplicate CSS in Next.js, dark mode, controlled inputs and dates that shift by a day.",
        Page: lazy(() => import("./pages/Troubleshooting")),
      },
      {
        id: "best-practices",
        title: "Best practices",
        path: "/best-practices",
        description:
          "Accessible labels, form validation, feedback, performance and theming habits for apps built with Sabled.",
        Page: lazy(() => import("./pages/BestPractices")),
      },
      {
        id: "ai-eval",
        title: "AI eval",
        path: "/ai-eval",
        description:
          "How well coding agents build real screens with Sabled: 20 tasks, compiled and clicked through in a browser, with and without the skill.",
        Page: lazy(() => import("./pages/AiEval")),
      },
    ],
  },
  {
    title: "Layout",
    pages: [
      c(
        "stack",
        "Stack",
        "Stack children in a column or row with even spacing and optional dividers.",
        () => import("./pages/components/StackDocs"),
      ),
      c(
        "flex",
        "Flex",
        "A flexbox container with props for direction, gap, alignment and wrapping.",
        () => import("./pages/components/FlexDocs"),
      ),
      c(
        "grid",
        "Grid",
        "A CSS grid with responsive columns and items that span or skip columns.",
        () => import("./pages/components/GridDocs"),
      ),
      c(
        "container",
        "Container",
        "Centre the page content and limit how wide it gets.",
        () => import("./pages/components/ContainerDocs"),
      ),
      c(
        "center",
        "Center",
        "Centre anything horizontally and vertically.",
        () => import("./pages/components/CenterDocs"),
      ),
      c(
        "space",
        "Space",
        "Even gaps between inline items such as buttons and links, with an optional separator.",
        () => import("./pages/components/SpaceDocs"),
      ),
      c(
        "aspect-ratio",
        "AspectRatio",
        "Keep an image, video or embed at a fixed width-to-height ratio.",
        () => import("./pages/components/AspectRatioDocs"),
      ),
      c(
        "scroll-area",
        "ScrollArea",
        "A scrolling box with a thin scrollbar and fading edges where content continues.",
        () => import("./pages/components/ScrollAreaDocs"),
      ),
      c(
        "splitter",
        "Splitter",
        "Resizable panels with draggable, keyboard-operable dividers.",
        () => import("./pages/components/SplitterDocs"),
      ),
      c(
        "affix",
        "Affix",
        "Keep a toolbar or summary in view while the page scrolls.",
        () => import("./pages/components/AffixDocs"),
      ),
      c(
        "app-shell",
        "AppShell",
        "The frame of an app: header, sidebar, content, aside and footer, responsive.",
        () => import("./pages/components/AppShellDocs"),
      ),
      c(
        "masonry",
        "Masonry",
        "Cards of different heights packed into columns, in order.",
        () => import("./pages/components/MasonryDocs"),
      ),
    ],
  },
  {
    title: "Typography",
    pages: [
      c(
        "text",
        "Text",
        "Body text with size, weight, colour, truncation, line clamping and copy.",
        () => import("./pages/components/TextDocs"),
      ),
      c(
        "heading",
        "Heading",
        "Headings h1–h6 with a size scale that can differ from the level.",
        () => import("./pages/components/HeadingDocs"),
      ),
      c(
        "link",
        "Link",
        "Text links, external links and router links, with clear focus and disabled states.",
        () => import("./pages/components/LinkDocs"),
      ),
      c(
        "kbd",
        "Kbd",
        "Keyboard keys and shortcuts, with ⌘/Ctrl picked per platform.",
        () => import("./pages/components/KbdDocs"),
      ),
      c(
        "code",
        "Code",
        "Inline code and code blocks with copy, line numbers and highlighted lines.",
        () => import("./pages/components/CodeDocs"),
      ),
      c(
        "blockquote",
        "Blockquote",
        "A quotation with an accent bar and attribution.",
        () => import("./pages/components/BlockquoteDocs"),
      ),
      c(
        "mark",
        "Mark",
        "Highlight words in text, such as search matches.",
        () => import("./pages/components/MarkDocs"),
      ),
      c(
        "list",
        "List",
        "Bulleted, numbered and icon lists.",
        () => import("./pages/components/ListDocs"),
      ),
      c(
        "visually-hidden",
        "VisuallyHidden",
        "Text for screen readers only, and skip links.",
        () => import("./pages/components/VisuallyHiddenDocs"),
      ),
    ],
  },
  {
    title: "Form",
    pages: [
      c(
        "button",
        "Button",
        "Trigger an action or link to a page, with variants, colors, icons and loading state.",
        () => import("./pages/components/ButtonDocs"),
      ),
      c(
        "close-button",
        "CloseButton",
        "The × button for dialogs, banners and tags, named for screen readers.",
        () => import("./pages/components/CloseButtonDocs"),
      ),
      c(
        "copy-button",
        "CopyButton",
        "Copy a value to the clipboard with a check mark and a spoken confirmation.",
        () => import("./pages/components/CopyButtonDocs"),
      ),
      c(
        "toggle",
        "Toggle",
        "A button that stays pressed, like Bold in a toolbar.",
        () => import("./pages/components/ToggleDocs"),
      ),
      c(
        "toggle-group",
        "ToggleGroup",
        "A row of toggles: one pressed at a time or several, with arrow-key focus.",
        () => import("./pages/components/ToggleGroupDocs"),
      ),
      c(
        "segmented-control",
        "SegmentedControl",
        "Pick one of a few options on a pill bar with a sliding thumb.",
        () => import("./pages/components/SegmentedControlDocs"),
      ),
      c(
        "float-button",
        "FloatButton",
        "Buttons that float in a corner, grouped behind a trigger, and back to top.",
        () => import("./pages/components/FloatButtonDocs"),
      ),
      c(
        "input",
        "Input",
        "Single-line text field with label, helper text, validation, clear button and password toggle.",
        () => import("./pages/components/InputDocs"),
      ),
      c(
        "search-input",
        "SearchInput",
        "A search field with Enter to search, clear, a search button or a shortcut hint.",
        () => import("./pages/components/SearchInputDocs"),
      ),
      c(
        "pin-input",
        "PinInput",
        "One-time code boxes with paste, SMS autofill and onComplete.",
        () => import("./pages/components/PinInputDocs"),
      ),
      c(
        "tags-input",
        "TagsInput",
        "Type to add tags, paste lists, limit and validate them.",
        () => import("./pages/components/TagsInputDocs"),
      ),
      c(
        "editable",
        "Editable",
        "Click-to-edit text such as titles; Enter saves, Escape cancels.",
        () => import("./pages/components/EditableDocs"),
      ),
      c(
        "textarea",
        "Textarea",
        "Multi-line text field that grows with its content, with an optional character count.",
        () => import("./pages/components/TextareaDocs"),
      ),
      c(
        "mentions",
        "Mentions",
        "A textarea that suggests people or tags after @ or #.",
        () => import("./pages/components/MentionsDocs"),
      ),
      c(
        "select",
        "Select",
        "Pick one or many options from a list, with search, groups and full keyboard support.",
        () => import("./pages/components/SelectDocs"),
      ),
      c(
        "combobox",
        "Combobox",
        "Type to filter options; strict or free text (Autocomplete), groups and async.",
        () => import("./pages/components/ComboboxDocs"),
      ),
      c(
        "tree-select",
        "TreeSelect",
        "A select whose options are a tree, with search and checkboxes.",
        () => import("./pages/components/TreeSelectDocs"),
      ),
      c(
        "cascader",
        "Cascader",
        "Pick a path through nested options, one column per level.",
        () => import("./pages/components/CascaderDocs"),
      ),
      c(
        "transfer",
        "Transfer",
        "Move items between two lists with search and select-all.",
        () => import("./pages/components/TransferDocs"),
      ),
      c(
        "checkbox",
        "Checkbox",
        "Toggle a single option on or off, including an indeterminate state.",
        () => import("./pages/components/CheckboxDocs"),
      ),
      c(
        "checkbox-card",
        "CheckboxCard",
        "Large selectable cards backed by real checkboxes, alone or in a group.",
        () => import("./pages/components/CheckboxCardDocs"),
      ),
      c(
        "radio",
        "Radio",
        "Choose exactly one option from a group, navigated with the arrow keys.",
        () => import("./pages/components/RadioDocs"),
        "RadioGroup",
      ),
      c(
        "radio-card",
        "RadioCard",
        "Plan and option pickers as cards, with radio keyboard behaviour.",
        () => import("./pages/components/RadioCardDocs"),
      ),
      c(
        "chip-group",
        "ChipGroup",
        "Filter chips: choose one or several tags from a set.",
        () => import("./pages/components/ChipGroupDocs"),
      ),
      c(
        "switch",
        "Switch",
        "Turn a setting on or off right away, with an optional loading state.",
        () => import("./pages/components/SwitchDocs"),
      ),
      c(
        "number-input",
        "NumberInput",
        "A field for numbers with steppers, keyboard stepping, limits and locale formatting.",
        () => import("./pages/components/NumberInputDocs"),
      ),
      c(
        "slider",
        "Slider",
        "Pick a number or a range by dragging along a track, with marks and formatted values.",
        () => import("./pages/components/SliderDocs"),
      ),
      c(
        "angle-slider",
        "AngleSlider",
        "A dial for picking an angle or direction.",
        () => import("./pages/components/AngleSliderDocs"),
      ),
      c(
        "rating",
        "Rating",
        "Star rating with halves, labels, custom symbols and keyboard support.",
        () => import("./pages/components/RatingDocs"),
      ),
      c(
        "date-picker",
        "DatePicker",
        "A field that opens a keyboard-friendly calendar, with limits, unavailable days and locales.",
        () => import("./pages/components/DatePickerDocs"),
      ),
      c(
        "date-range-picker",
        "DateRangePicker",
        "Pick a start and end date, with hover preview, presets and limits.",
        () => import("./pages/components/DateRangePickerDocs"),
      ),
      c(
        "date-time-picker",
        "DateTimePicker",
        "Pick a date and a time in one popup.",
        () => import("./pages/components/DateTimePickerDocs"),
      ),
      c(
        "time-picker",
        "TimePicker",
        "Pick a time of day from hour and minute columns.",
        () => import("./pages/components/TimePickerDocs"),
      ),
      c(
        "month-picker",
        "MonthPicker",
        "Pick a month or a year from a grid.",
        () => import("./pages/components/MonthPickerDocs"),
      ),
      c(
        "color-picker",
        "ColorPicker",
        "Pick a colour with an area, sliders, hex field, swatches and eyedropper.",
        () => import("./pages/components/ColorPickerDocs"),
      ),
      c(
        "upload",
        "Upload",
        "Pick or drop files, check them, and upload them with progress and retry.",
        () => import("./pages/components/UploadDocs"),
      ),
      c(
        "dropzone",
        "Dropzone",
        "A drop area for files, or a page-wide target while files are dragged.",
        () => import("./pages/components/DropzoneDocs"),
      ),
      c(
        "file-button",
        "FileButton",
        "Open the file picker from any button.",
        () => import("./pages/components/FileButtonDocs"),
      ),
      c(
        "signature-pad",
        "SignaturePad",
        "Draw or type a signature and export it as an image.",
        () => import("./pages/components/SignaturePadDocs"),
      ),
      c(
        "fieldset",
        "Fieldset",
        "A titled group of fields that can be disabled at once.",
        () => import("./pages/components/FieldsetDocs"),
      ),
      c(
        "input-group",
        "InputGroup",
        "Join inputs, addons, selects and buttons into one bar.",
        () => import("./pages/components/InputGroupDocs"),
      ),
      c(
        "form",
        "Form",
        "Validate on submit with built-in checks, your own rules or server errors, and get plain values.",
        () => import("./pages/components/FormDocs"),
      ),
    ],
  },
  {
    title: "Charts",
    pages: [
      {
        ...c(
          "funnel-chart",
          "FunnelChart",
          "Follow each stage from signup to purchase. Percentages use the first stage as the denominator.",
          () => import("./pages/components/FunnelChartDocs"),
        ),
        source: "packages/sabled/src/components/charts",
      },
      {
        ...c(
          "gauge-chart",
          "GaugeChart",
          "Track a KPI against a target. The marker shows the target. The upper bound must exceed the lower bound.",
          () => import("./pages/components/GaugeChartDocs"),
        ),
        source: "packages/sabled/src/components/charts",
      },
      {
        ...c(
          "radar-chart",
          "RadarChart",
          "Compare teams on a shared scale. Use three or more axes and non-negative values.",
          () => import("./pages/components/RadarChartDocs"),
        ),
        source: "packages/sabled/src/components/charts",
      },
      {
        ...c(
          "heatmap",
          "Heatmap",
          "Compare hourly orders. Missing cells use null. Use arrow keys to move between rows and columns.",
          () => import("./pages/components/HeatmapDocs"),
        ),
        source: "packages/sabled/src/components/charts",
      },
      {
        ...c(
          "scatter-chart",
          "ScatterChart",
          "Compare unit price (X) and units sold (Y). Range indices follow ascending X order.",
          () => import("./pages/components/ScatterChartDocs"),
        ),
        source: "packages/sabled/src/components/charts",
      },
      {
        ...c(
          "stacked-bar-chart",
          "StackedBarChart",
          "Separate revenue and refunds around zero. Select a series to hide it.",
          () => import("./pages/components/StackedBarChartDocs"),
        ),
        source: "packages/sabled/src/components/charts",
      },
      {
        ...c(
          "line-chart",
          "LineChart",
          "Compare trends over time across several series.",
          () => import("./pages/components/LineChartDocs"),
        ),
        source: "packages/sabled/src/components/charts",
      },
      {
        ...c(
          "area-chart",
          "AreaChart",
          "Show changes in volume with shaded areas.",
          () => import("./pages/components/AreaChartDocs"),
        ),
        source: "packages/sabled/src/components/charts",
      },
      {
        ...c(
          "bar-chart",
          "BarChart",
          "Compare grouped values above and below zero.",
          () => import("./pages/components/BarChartDocs"),
        ),
        source: "packages/sabled/src/components/charts",
      },
      {
        ...c(
          "composite-chart",
          "CompositeChart",
          "Combine bars, lines and areas on one scale.",
          () => import("./pages/components/CompositeChartDocs"),
        ),
        source: "packages/sabled/src/components/charts",
      },
      c(
        "sparkline",
        "Sparkline",
        "A tiny trend line for tables, text and cards.",
        () => import("./pages/components/SparklineDocs"),
      ),
      c(
        "bar-list",
        "BarList",
        "Ranked horizontal bars with labels: top pages, countries.",
        () => import("./pages/components/BarListDocs"),
      ),
      c(
        "donut-chart",
        "DonutChart",
        "Parts of a whole as a ring, with legend and data table.",
        () => import("./pages/components/DonutChartDocs"),
      ),
    ],
  },
  {
    title: "Business",
    pages: [
      c(
        "filter-bar",
        "FilterBar",
        "Combine status, date and amount filters. On phones, apply or cancel changes in a sheet.",
        () => import("./pages/components/FilterBarDocs"),
      ),
      c(
        "drawer-form",
        "DrawerForm",
        "Create or edit a record. Return field errors from onSave. Try a name shorter than three characters.",
        () => import("./pages/components/DrawerFormDocs"),
      ),
      c(
        "saved-views",
        "SavedViews",
        "Save filters and column layout by name. Store the controlled views in your application to keep them between sessions.",
        () => import("./pages/components/SavedViewsDocs"),
      ),
      c(
        "kanban",
        "Kanban",
        "Drag a card to another column or choose its destination with touch or keyboard.",
        () => import("./pages/components/KanbanDocs"),
      ),
      c(
        "scheduler",
        "Scheduler",
        "Browse a daily agenda in local time. Events spanning midnight appear on both days.",
        () => import("./pages/components/SchedulerDocs"),
      ),
      c(
        "form-builder",
        "FormBuilder",
        "Build a multi-step form from a schema. Enter Business to reveal the company field.",
        () => import("./pages/components/FormBuilderDocs"),
      ),
    ],
  },
  {
    title: "Data display",
    pages: [
      c(
        "stat-card",
        "StatCard",
        "A KPI tile with a big number, change and trend.",
        () => import("./pages/components/StatCardDocs"),
      ),
      c(
        "virtual-list",
        "VirtualList",
        "Render only what is in view: 100,000 rows stay fast.",
        () => import("./pages/components/VirtualListDocs"),
      ),
      c(
        "infinite-scroll",
        "InfiniteScroll",
        "Load the next page as the end comes into view.",
        () => import("./pages/components/InfiniteScrollDocs"),
      ),
      c(
        "sortable-list",
        "SortableList",
        "Reorder by drag or keyboard, with announcements.",
        () => import("./pages/components/SortableListDocs"),
      ),
      c(
        "card",
        "Card",
        "Group content and actions about one subject, optionally pressable.",
        () => import("./pages/components/CardDocs"),
      ),
      c(
        "badge",
        "Badge",
        "A count or status dot attached to another element, or a standalone label.",
        () => import("./pages/components/BadgeDocs"),
      ),
      c(
        "avatar",
        "Avatar",
        "A person or entity shown as an image, initials or icon, with a fallback.",
        () => import("./pages/components/AvatarDocs"),
      ),
      c(
        "tooltip",
        "Tooltip",
        "A short hint on hover, focus or click, dismissible with Escape.",
        () => import("./pages/components/TooltipDocs"),
      ),
      c(
        "popover",
        "Popover",
        "A floating panel for links, buttons or a form, attached to a trigger.",
        () => import("./pages/components/PopoverDocs"),
      ),
      c(
        "chip",
        "Chip",
        "A compact label for a tag, filter, status or person, optionally removable.",
        () => import("./pages/components/ChipDocs"),
      ),
      c(
        "divider",
        "Divider",
        "A thin line between sections, horizontal or vertical, with an optional label.",
        () => import("./pages/components/DividerDocs"),
      ),
      c(
        "skeleton",
        "Skeleton",
        "A placeholder in the shape of the content that is loading.",
        () => import("./pages/components/SkeletonDocs"),
      ),
      c(
        "empty",
        "Empty",
        "What to show when there is no data yet, and what to do about it.",
        () => import("./pages/components/EmptyDocs"),
      ),
      c(
        "accordion",
        "Accordion",
        "Show and hide sections of related content, one or several at a time.",
        () => import("./pages/components/AccordionDocs"),
      ),
      c(
        "table",
        "Table",
        "Rows of data with sorting, row selection, and loading and empty states.",
        () => import("./pages/components/TableDocs"),
      ),
      c(
        "data-table",
        "DataTable",
        "Build a React data table with server-side search, sorting, row selection and pagination. Cancel stale requests as filters change.",
        () => import("./pages/components/DataTableDocs"),
      ),
      c(
        "descriptions",
        "Descriptions",
        "Read-only label and value pairs in a responsive grid.",
        () => import("./pages/components/DescriptionsDocs"),
      ),
      c(
        "statistic",
        "Statistic",
        "Headline numbers with trend, formatting and a live Countdown.",
        () => import("./pages/components/StatisticDocs"),
      ),
      c(
        "timeline",
        "Timeline",
        "Events in order: activity feeds, tracking and changelogs.",
        () => import("./pages/components/TimelineDocs"),
      ),
      c(
        "image",
        "Image",
        "Lazy images with shimmer, fallback and a full-screen viewer.",
        () => import("./pages/components/ImageDocs"),
      ),
      c(
        "carousel",
        "Carousel",
        "Swipeable slides with arrows, dots and pausable autoplay.",
        () => import("./pages/components/CarouselDocs"),
      ),
      c(
        "event-calendar",
        "EventCalendar",
        "A month view with events in each day.",
        () => import("./pages/components/EventCalendarDocs"),
      ),
      c(
        "qr-code",
        "QRCode",
        "QR codes drawn as SVG, with colours and a logo. No dependencies.",
        () => import("./pages/components/QRCodeDocs"),
      ),
      c(
        "marquee",
        "Marquee",
        "Content that scrolls forever: logo walls and tickers.",
        () => import("./pages/components/MarqueeDocs"),
      ),
      c(
        "watermark",
        "Watermark",
        "Faint repeated text or logo over content.",
        () => import("./pages/components/WatermarkDocs"),
      ),
      c(
        "tree",
        "Tree",
        "A nested list that opens and closes, with selection and cascading checkboxes.",
        () => import("./pages/components/TreeDocs"),
      ),
    ],
  },
  {
    title: "Navigation",
    pages: [
      c(
        "breadcrumbs",
        "Breadcrumbs",
        "Where the page sits in the site, with collapse and router links.",
        () => import("./pages/components/BreadcrumbsDocs"),
      ),
      c(
        "navbar",
        "Navbar",
        "The top bar with brand, links, actions and a mobile menu.",
        () => import("./pages/components/NavbarDocs"),
      ),
      c(
        "sidebar",
        "Sidebar",
        "An app side column: collapsible rail on desktop, drawer on phones.",
        () => import("./pages/components/SidebarDocs"),
      ),
      c(
        "menu",
        "Menu",
        "Vertical site navigation with groups, nested items and a collapsed rail.",
        () => import("./pages/components/MenuDocs"),
      ),
      c(
        "nav-link",
        "NavLink",
        "A sidebar link with icon, description, active state and children.",
        () => import("./pages/components/NavLinkDocs"),
      ),
      c(
        "anchor",
        "Anchor",
        "A table of contents that follows the scroll.",
        () => import("./pages/components/AnchorDocs"),
      ),
      c(
        "command-palette",
        "CommandPalette",
        "Search and run commands from a ⌘K dialog.",
        () => import("./pages/components/CommandPaletteDocs"),
      ),
      c(
        "context-menu",
        "ContextMenu",
        "A menu at the pointer on right-click, with keyboard support.",
        () => import("./pages/components/ContextMenuDocs"),
      ),
      c(
        "menubar",
        "Menubar",
        "A desktop-style bar of menus: File, Edit, View.",
        () => import("./pages/components/MenubarDocs"),
      ),
      c(
        "burger",
        "Burger",
        "The menu button that turns into an X.",
        () => import("./pages/components/BurgerDocs"),
      ),
      c(
        "tabs",
        "Tabs",
        "Switch between views of related content, with an indicator that follows the selection.",
        () => import("./pages/components/TabsDocs"),
      ),
      c(
        "pagination",
        "Pagination",
        "Move through a long list split into pages.",
        () => import("./pages/components/PaginationDocs"),
      ),
      c(
        "steps",
        "Steps",
        "Show progress through a sequence, such as a checkout or setup wizard.",
        () => import("./pages/components/StepsDocs"),
      ),
      c(
        "stepper",
        "Stepper",
        "A multi-step form with validation, Back and Next.",
        () => import("./pages/components/StepperDocs"),
      ),
      c(
        "dropdown",
        "Dropdown",
        "A menu of actions or options that opens from a button, fully keyboard operable.",
        () => import("./pages/components/DropdownDocs"),
      ),
    ],
  },
  {
    title: "Feedback",
    pages: [
      c(
        "alert",
        "Alert",
        "An inline message about the page or a task: info, success, warning or error.",
        () => import("./pages/components/AlertDocs"),
      ),
      c(
        "modal",
        "Modal",
        "A dialog over the page that traps focus, locks scrolling and closes with Escape.",
        () => import("./pages/components/ModalDocs"),
      ),
      c(
        "drawer",
        "Drawer",
        "A panel that slides in from an edge, for filters, details or a form beside the page.",
        () => import("./pages/components/DrawerDocs"),
      ),
      c(
        "sheet",
        "Sheet",
        "A bottom sheet for phones that drags down to close.",
        () => import("./pages/components/SheetDocs"),
      ),
      c(
        "tour",
        "Tour",
        "A guided walkthrough with a spotlight on each step.",
        () => import("./pages/components/TourDocs"),
      ),
      c(
        "message",
        "Message",
        "Short toast notifications called from anywhere with message(), including promise states.",
        () => import("./pages/components/MessageDocs"),
      ),
      {
        ...c(
          "notification",
          "Notification",
          "Cards with a title, description and actions, opened from anywhere with notification().",
          () => import("./pages/components/NotificationDocs"),
        ),
        importName: "notification",
      },
      c(
        "confirm",
        "Confirm",
        "Ask before a destructive action with await confirm() without managing state or writing JSX.",
        () => import("./pages/components/ConfirmDocs"),
      ),
      c(
        "progress",
        "Progress",
        "Show how far an operation has come, as a bar or a circle.",
        () => import("./pages/components/ProgressDocs"),
      ),
      c(
        "spinner",
        "Spinner",
        "Indicate loading, on its own or covering the content that is loading.",
        () => import("./pages/components/SpinnerDocs"),
      ),
      c(
        "banner",
        "Banner",
        "A full-width notice across the top of the site.",
        () => import("./pages/components/BannerDocs"),
      ),
      c(
        "result",
        "Result",
        "The end of a flow or a page state: success, error, 404, 403, 500.",
        () => import("./pages/components/ResultDocs"),
      ),
      c(
        "popconfirm",
        "Popconfirm",
        "A small confirm bubble next to the button that asked.",
        () => import("./pages/components/PopconfirmDocs"),
      ),
      c(
        "alert-dialog",
        "AlertDialog",
        "The JSX form of confirm(): a controlled dialog that asks first.",
        () => import("./pages/components/AlertDialogDocs"),
      ),
      c(
        "loading-overlay",
        "LoadingOverlay",
        "Covers a box while it loads and blocks clicks there.",
        () => import("./pages/components/LoadingOverlayDocs"),
      ),
      c(
        "circular-progress",
        "CircularProgress",
        "Progress as a ring, plus RingProgress for parts of a whole.",
        () => import("./pages/components/CircularProgressDocs"),
      ),
      c(
        "meter",
        "Meter",
        "A level within a known range, coloured by zone.",
        () => import("./pages/components/MeterDocs"),
      ),
      c(
        "hover-card",
        "HoverCard",
        "A preview card on hover or focus, for profiles and links.",
        () => import("./pages/components/HoverCardDocs"),
      ),
      c(
        "overlay",
        "Overlay",
        "A dimming layer over a box or the page.",
        () => import("./pages/components/OverlayDocs"),
      ),
    ],
  },
  {
    title: "Utility",
    pages: [
      {
        ...c(
          "hooks",
          "Hooks",
          "useDisclosure, useHotkeys, useLocalStorage and more, also from sabled/hooks.",
          () => import("./pages/components/HooksDocs"),
        ),
        importName: "useDisclosure, useHotkeys",
        source: "packages/sabled/src/hooks",
      },
      c(
        "collapse",
        "Collapse",
        "Height animation for show/hide, plus Transition presets.",
        () => import("./pages/components/CollapseDocs"),
      ),
      c(
        "portal",
        "Portal",
        "Render children elsewhere in the document.",
        () => import("./pages/components/PortalDocs"),
      ),
      c(
        "focus-trap",
        "FocusTrap",
        "Keep Tab inside a region while it is active.",
        () => import("./pages/components/FocusTrapDocs"),
      ),
      c(
        "click-outside",
        "ClickOutside",
        "Know when the user presses outside or hits Escape.",
        () => import("./pages/components/ClickOutsideDocs"),
      ),
      c(
        "theme-toggle",
        "ThemeToggle",
        "A light/dark switch with a circular view transition.",
        () => import("./pages/components/ThemeToggleDocs"),
      ),
      c(
        "highlight",
        "Highlight",
        "Mark search terms inside text.",
        () => import("./pages/components/HighlightDocs"),
      ),
      c(
        "truncate",
        "Truncate",
        "Cut long text at the end, start or middle.",
        () => import("./pages/components/TruncateDocs"),
      ),
      c(
        "spoiler",
        "Spoiler",
        "Show the start of long content with Show more.",
        () => import("./pages/components/SpoilerDocs"),
      ),
      c(
        "toolbar",
        "Toolbar",
        "A group of controls with one Tab stop and arrow keys.",
        () => import("./pages/components/ToolbarDocs"),
      ),
      c(
        "pill",
        "Pill",
        "Compact removable values, such as active filters.",
        () => import("./pages/components/PillDocs"),
      ),
      c(
        "number-formatter",
        "NumberFormatter",
        "Numbers, money, percent and compact values with Intl.",
        () => import("./pages/components/NumberFormatterDocs"),
      ),
      c(
        "relative-time",
        "RelativeTime",
        "“3 minutes ago” that keeps itself current.",
        () => import("./pages/components/RelativeTimeDocs"),
      ),
      c(
        "error-boundary",
        "ErrorBoundary",
        "Catch render errors and show a fallback with retry.",
        () => import("./pages/components/ErrorBoundaryDocs"),
      ),
    ],
  },
];

export const pages: DocPage[] = groups.flatMap((g) => g.pages);

export const findPage = (path: string) => pages.find((p) => p.path === path);

export const groupOf = (page: DocPage) => groups.find((g) => g.pages.includes(page))!;

export const neighbours = (page: DocPage) => {
  const i = pages.indexOf(page);
  return { prev: pages[i - 1], next: pages[i + 1] };
};

export const legacyPath = (id: string) => pages.find((p) => p.id === id)?.path;

export const REPO = "https://github.com/Shinebayr2005/sabled";
