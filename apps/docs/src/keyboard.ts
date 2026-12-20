/**
 * Keyboard map of each interactive component. The docs page renders it as a
 * table and e2e/keyboard-map.spec.ts presses every row on that page and checks
 * the outcome, so the table cannot drift from what the component does.
 */

/** What a row's key press must do, checked in the browser. */
export type KeyCheck =
  | { popup: "listbox" | "menu" | "dialog" | "tooltip" | "tree" | "grid"; open: boolean }
  /** returns: back on the target; inside: within the open popup; moves: elsewhere than before */
  | { focus: "returns" | "inside" | "moves" }
  | { checked: "toggles" | "next" }
  | { pressed: "toggles" }
  | { expanded: "toggles" }
  | { value: "up" | "down" | "min" | "max" }
  | { selected: "moves" }
  /** aria-activedescendant on the target changes */
  | { active: "moves" };

export interface KeyRow {
  /** Keys pressed in order, in Playwright names (ArrowDown, Shift+Tab). */
  keys: string[];
  /** Keys pressed first, from the focused target, to reach the state the row starts in. */
  setup?: string[];
  en: string;
  mn: string;
  check: KeyCheck[];
}

export interface KeyMap {
  /** First element on the page with this role (and name) receives the keys. */
  target: {
    role:
      | "combobox"
      | "button"
      | "tab"
      | "checkbox"
      | "switch"
      | "radio"
      | "slider"
      | "spinbutton"
      | "treeitem"
      | "separator"
      | "textbox"
      | "gridcell"
      | "link"
      | "menuitem";
    name?: string | RegExp;
  };
  rows: KeyRow[];
}

const escapeCloses = (
  popup: "listbox" | "menu" | "dialog" | "tree" | "grid",
  setup: string[],
): KeyRow => ({
  keys: ["Escape"],
  setup,
  en: "Closes it and keeps focus on the trigger",
  mn: "Хааж focus-ийг нээгч дээр үлдээнэ",
  check: [{ popup, open: false }, { focus: "returns" }],
});

export const KEYBOARD: Record<string, KeyMap> = {
  select: {
    target: { role: "combobox" },
    rows: [
      {
        keys: ["ArrowDown"],
        en: "Opens the list",
        mn: "Жагсаалтыг нээнэ",
        check: [{ popup: "listbox", open: true }],
      },
      {
        keys: ["Enter"],
        en: "Opens the list",
        mn: "Жагсаалтыг нээнэ",
        check: [{ popup: "listbox", open: true }],
      },
      {
        keys: ["ArrowDown"],
        setup: ["ArrowDown"],
        en: "Moves the highlight while the list is open (↑ goes back)",
        mn: "Жагсаалт нээлттэй үед тодруулгыг шилжүүлнэ (↑ буцаана)",
        check: [{ active: "moves" }],
      },
      {
        keys: ["Enter"],
        setup: ["ArrowDown", "ArrowDown"],
        en: "Chooses the highlighted option and closes the list",
        mn: "Тодруулсан сонголтыг авч жагсаалтыг хаана",
        check: [{ popup: "listbox", open: false }, { focus: "returns" }],
      },
      escapeCloses("listbox", ["ArrowDown"]),
    ],
  },
  dropdown: {
    target: { role: "button", name: "Actions" },
    rows: [
      {
        keys: ["Enter"],
        en: "Opens the menu and focuses the first item",
        mn: "Цэсийг нээж эхний зүйлд focus хийнэ",
        check: [{ popup: "menu", open: true }, { focus: "inside" }],
      },
      {
        keys: ["ArrowUp"],
        en: "Opens the menu and focuses the last item",
        mn: "Цэсийг нээж сүүлийн зүйлд focus хийнэ",
        check: [{ popup: "menu", open: true }, { focus: "inside" }],
      },
      {
        keys: ["ArrowDown"],
        setup: ["Enter"],
        en: "Moves to the next item (↑ to the previous)",
        mn: "Дараагийн зүйл рүү шилжинэ (↑ өмнөх рүү)",
        check: [{ focus: "moves" }, { focus: "inside" }],
      },
      escapeCloses("menu", ["Enter"]),
    ],
  },
  modal: {
    target: { role: "button", name: "Open modal" },
    rows: [
      {
        keys: ["Enter"],
        en: "Opens the dialog and moves focus into it",
        mn: "Цонхыг нээж focus-ийг дотор нь оруулна",
        check: [{ popup: "dialog", open: true }, { focus: "inside" }],
      },
      {
        keys: ["Tab", "Tab", "Tab", "Tab", "Tab", "Tab"],
        setup: ["Enter"],
        en: "Tab and Shift+Tab cycle inside the dialog",
        mn: "Tab болон Shift+Tab цонхны дотор эргэлдэнэ",
        check: [{ focus: "inside" }],
      },
      escapeCloses("dialog", ["Enter"]),
    ],
  },
  drawer: {
    target: { role: "button", name: "Filters" },
    rows: [
      {
        keys: ["Enter"],
        en: "Opens the drawer and moves focus into it",
        mn: "Drawer-ийг нээж focus-ийг дотор нь оруулна",
        check: [{ popup: "dialog", open: true }, { focus: "inside" }],
      },
      escapeCloses("dialog", ["Enter"]),
    ],
  },
  popover: {
    target: { role: "button", name: "Details" },
    rows: [
      {
        keys: ["Enter"],
        en: "Opens the popover",
        mn: "Popover-ийг нээнэ",
        check: [{ popup: "dialog", open: true }],
      },
      escapeCloses("dialog", ["Enter"]),
    ],
  },
  tabs: {
    target: { role: "tab" },
    rows: [
      {
        keys: ["ArrowRight"],
        en: "Selects and focuses the next tab (← the previous)",
        mn: "Дараагийн tab-ийг сонгож focus хийнэ (← өмнөхийг)",
        check: [{ selected: "moves" }],
      },
      {
        keys: ["End"],
        en: "Selects the last tab (Home the first)",
        mn: "Сүүлийн tab-ийг сонгоно (Home эхнийхийг)",
        check: [{ selected: "moves" }],
      },
    ],
  },
  checkbox: {
    target: { role: "checkbox" },
    rows: [
      {
        keys: ["Space"],
        en: "Checks or unchecks it",
        mn: "Чагтлах эсвэл чагтыг арилгана",
        check: [{ checked: "toggles" }],
      },
    ],
  },
  switch: {
    target: { role: "switch" },
    rows: [
      {
        keys: ["Space"],
        en: "Turns it on or off",
        mn: "Асаах эсвэл унтраана",
        check: [{ checked: "toggles" }],
      },
    ],
  },
  radio: {
    target: { role: "radio" },
    rows: [
      {
        keys: ["ArrowDown"],
        en: "Checks and focuses the next option (↑ the previous)",
        mn: "Дараагийн сонголтыг сонгож focus хийнэ (↑ өмнөхийг)",
        check: [{ checked: "next" }],
      },
    ],
  },
  slider: {
    target: { role: "slider" },
    rows: [
      {
        keys: ["ArrowRight"],
        en: "Increases the value by one step (← decreases)",
        mn: "Утгыг нэг алхмаар нэмнэ (← хасна)",
        check: [{ value: "up" }],
      },
      {
        keys: ["ArrowLeft"],
        en: "Decreases the value by one step",
        mn: "Утгыг нэг алхмаар хасна",
        check: [{ value: "down" }],
      },
      {
        keys: ["Home"],
        en: "Moves to the minimum",
        mn: "Хамгийн бага утга руу шилжинэ",
        check: [{ value: "min" }],
      },
      {
        keys: ["End"],
        en: "Moves to the maximum",
        mn: "Хамгийн их утга руу шилжинэ",
        check: [{ value: "max" }],
      },
    ],
  },
  accordion: {
    target: { role: "button", name: "How long does shipping take?" },
    rows: [
      {
        keys: ["Enter"],
        en: "Opens or closes the panel (Space too)",
        mn: "Хэсгийг нээх эсвэл хаана (Space ч мөн)",
        check: [{ expanded: "toggles" }],
      },
    ],
  },
};

/** Enter opens a dialog and moves focus into it; Escape closes it again. */
const dialogTrigger = (name: string, what: { en: string; mn: string }): KeyMap => ({
  target: { role: "button", name },
  rows: [
    {
      keys: ["Enter"],
      en: `Opens the ${what.en} and moves focus into it (Space too)`,
      mn: `${what.mn} нээж focus-ийг дотор нь оруулна (Space ч мөн)`,
      check: [{ popup: "dialog", open: true }, { focus: "inside" }],
    },
    escapeCloses("dialog", ["Enter"]),
  ],
});

/** A field that opens a panel: Enter or ↓ opens it, Escape closes it. */
const pickerField = (
  popup: "listbox" | "dialog" | "tree" | "grid",
  what: { en: string; mn: string },
): KeyMap => ({
  target: { role: "combobox" },
  rows: [
    {
      keys: ["Enter"],
      en: `Opens the ${what.en} and moves focus into it (Space and ↓ too)`,
      mn: `${what.mn} нээж focus-ийг дотор нь оруулна (Space болон ↓ ч мөн)`,
      check: [{ popup, open: true }, { focus: "inside" }],
    },
    escapeCloses(popup, ["Enter"]),
  ],
});

/** A button that shows or hides a region: Enter or Space flips aria-expanded. */
const disclosure = (
  name: string,
  what: { en: string; mn: string },
  en = "Opens or closes the",
  mn = "нээнэ эсвэл хаана",
): KeyMap => ({
  target: { role: "button", name },
  rows: [
    {
      keys: ["Enter"],
      en: `${en} ${what.en} (Space too)`,
      mn: `${what.mn} ${mn} (Space ч мөн)`,
      check: [{ expanded: "toggles" }],
    },
  ],
});

const valueKeys = (more: { en: string; mn: string } = { en: "", mn: "" }): KeyRow[] => [
  {
    keys: ["ArrowRight"],
    en: `Increases the value by one step (↑ too)${more.en}`,
    mn: `Утгыг нэг алхмаар нэмнэ (↑ ч мөн)${more.mn}`,
    check: [{ value: "up" }],
  },
  {
    keys: ["ArrowLeft"],
    en: "Decreases the value by one step (↓ too)",
    mn: "Утгыг нэг алхмаар хасна (↓ ч мөн)",
    check: [{ value: "down" }],
  },
];

Object.assign(KEYBOARD, {
  combobox: {
    target: { role: "combobox" },
    rows: [
      {
        keys: ["ArrowDown"],
        en: "Opens the list",
        mn: "Жагсаалтыг нээнэ",
        check: [{ popup: "listbox", open: true }],
      },
      {
        keys: ["ArrowDown"],
        setup: ["ArrowDown"],
        en: "Moves the highlight; typing filters the list",
        mn: "Тодруулгыг шилжүүлнэ; бичихэд жагсаалт шүүгдэнэ",
        check: [{ active: "moves" }],
      },
      {
        keys: ["Escape"],
        setup: ["ArrowDown"],
        en: "Closes the list and keeps what you typed",
        mn: "Жагсаалтыг хааж бичсэн текстийг үлдээнэ",
        check: [{ popup: "listbox", open: false }, { focus: "returns" }],
      },
    ],
  },
  "number-input": {
    target: { role: "spinbutton" },
    rows: [
      {
        keys: ["ArrowUp"],
        en: "Increases the value by one step (Page Up by ten)",
        mn: "Утгыг нэг алхмаар нэмнэ (Page Up арваар)",
        check: [{ value: "up" }],
      },
      {
        keys: ["ArrowDown"],
        en: "Decreases the value by one step (Page Down by ten)",
        mn: "Утгыг нэг алхмаар хасна (Page Down арваар)",
        check: [{ value: "down" }],
      },
    ],
  },
  "angle-slider": { target: { role: "slider" }, rows: valueKeys() },
  rating: { target: { role: "slider" }, rows: valueKeys() },
  splitter: {
    target: { role: "separator" },
    rows: [
      {
        keys: ["ArrowRight"],
        en: "Makes the first panel wider (← narrower)",
        mn: "Эхний хэсгийг өргөсгөнө (← нарийсгана)",
        check: [{ value: "up" }],
      },
      {
        keys: ["ArrowLeft"],
        en: "Makes the first panel narrower",
        mn: "Эхний хэсгийг нарийсгана",
        check: [{ value: "down" }],
      },
    ],
  },
  "segmented-control": {
    target: { role: "radio" },
    rows: [
      {
        keys: ["ArrowRight"],
        en: "Selects and focuses the next option (← the previous)",
        mn: "Дараагийн сонголтыг сонгож focus хийнэ (← өмнөхийг)",
        check: [{ checked: "next" }],
      },
    ],
  },
  "radio-card": {
    target: { role: "radio" },
    rows: [
      {
        keys: ["ArrowDown"],
        en: "Selects and focuses the next card (↑ the previous)",
        mn: "Дараагийн картыг сонгож focus хийнэ (↑ өмнөхийг)",
        check: [{ checked: "next" }],
      },
    ],
  },
  "checkbox-card": {
    target: { role: "checkbox" },
    rows: [
      {
        keys: ["Space"],
        en: "Selects or clears the card",
        mn: "Картыг сонгох эсвэл сонголтыг арилгана",
        check: [{ checked: "toggles" }],
      },
    ],
  },
  toggle: {
    target: { role: "button", name: "Bold" },
    rows: [
      {
        keys: ["Space"],
        en: "Presses or releases it (Enter too)",
        mn: "Дарах эсвэл суллана (Enter ч мөн)",
        check: [{ pressed: "toggles" }],
      },
    ],
  },
  "chip-group": {
    target: { role: "button", name: "React" },
    rows: [
      {
        keys: ["Space"],
        en: "Selects or clears the chip (Enter too)",
        mn: "Chip-ийг сонгох эсвэл сонголтыг арилгана (Enter ч мөн)",
        check: [{ pressed: "toggles" }],
      },
    ],
  },
  "toggle-group": {
    target: { role: "button", name: "Left" },
    rows: [
      {
        keys: ["ArrowRight"],
        en: "Moves focus to the next button (← the previous)",
        mn: "Focus-ийг дараагийн товч руу шилжүүлнэ (← өмнөх рүү)",
        check: [{ focus: "moves" }],
      },
    ],
  },
  toolbar: {
    target: { role: "button", name: "Bold" },
    rows: [
      {
        keys: ["ArrowRight"],
        en: "Moves focus to the next control (← the previous)",
        mn: "Focus-ийг дараагийн удирдлага руу шилжүүлнэ (← өмнөх рүү)",
        check: [{ focus: "moves" }],
      },
      {
        keys: ["End"],
        en: "Moves focus to the last control (Home the first)",
        mn: "Focus-ийг сүүлийн удирдлага руу шилжүүлнэ (Home эхний рүү)",
        check: [{ focus: "moves" }],
      },
    ],
  },
  tree: {
    target: { role: "treeitem" },
    rows: [
      {
        keys: ["ArrowDown"],
        en: "Moves focus to the next visible item (↑ the previous)",
        mn: "Focus-ийг дараагийн харагдах зүйл рүү шилжүүлнэ (↑ өмнөх рүү)",
        check: [{ focus: "moves" }],
      },
      {
        keys: ["ArrowLeft"],
        en: "Closes an open folder (→ opens it, then moves into it)",
        mn: "Нээлттэй хавтсыг хаана (→ нээгээд дотор нь орно)",
        check: [{ expanded: "toggles" }],
      },
    ],
  },
  "pin-input": {
    target: { role: "textbox", name: "Character 1 of 6" },
    rows: [
      {
        keys: ["ArrowRight"],
        en: "Moves to the next box (← the previous); typing fills and moves on",
        mn: "Дараагийн нүд рүү шилжинэ (← өмнөх рүү); бичихэд бөглөөд цааш шилжинэ",
        check: [{ focus: "moves" }],
      },
    ],
  },
  collapse: {
    // the label switches between Show and Hide
    target: { role: "button", name: "details" },
    rows: [
      {
        keys: ["Enter"],
        en: "Shows or hides the content (Space too)",
        mn: "Агуулгыг харуулах эсвэл нууна (Space ч мөн)",
        check: [{ expanded: "toggles" }],
      },
    ],
  },
  spoiler: {
    // the label switches between Show more and Show less
    target: { role: "button", name: /^Show (more|less)$/ },
    rows: [
      {
        keys: ["Enter"],
        en: "Shows or hides the rest (Space too)",
        mn: "Үлдсэн хэсгийг харуулах эсвэл нууна (Space ч мөн)",
        check: [{ expanded: "toggles" }],
      },
    ],
  },
  tooltip: {
    target: { role: "button", name: "Hover me" },
    rows: [
      {
        keys: ["Shift+Tab", "Tab"],
        en: "Focusing the trigger shows the tooltip",
        mn: "Нээгчид focus ирэхэд tooltip харагдана",
        check: [{ popup: "tooltip", open: true }],
      },
      {
        keys: ["Escape"],
        setup: ["Shift+Tab", "Tab"],
        en: "Hides it and keeps focus where it is",
        mn: "Нууж focus-ийг байранд нь үлдээнэ",
        check: [{ popup: "tooltip", open: false }, { focus: "returns" }],
      },
    ],
  },
  "alert-dialog": dialogTrigger("Delete project", {
    en: "confirmation",
    mn: "Баталгаажуулах цонхыг",
  }),
  popconfirm: dialogTrigger("Delete", { en: "confirmation", mn: "Баталгаажуулах цонхыг" }),
  "command-palette": dialogTrigger("Open palette", { en: "palette", mn: "Командын цонхыг" }),
  "date-time-picker": pickerField("dialog", {
    en: "date and time panel",
    mn: "Огноо, цагийн самбарыг",
  }),
  sheet: dialogTrigger("Open filters", { en: "sheet", mn: "Sheet-ийг" }),
  popover: dialogTrigger("Usage", { en: "popover", mn: "Popover-ийг" }),
  image: dialogTrigger("Open Mountain valley", { en: "preview", mn: "Томруулсан зургийг" }),
  tour: dialogTrigger("Start tour", { en: "first step", mn: "Эхний алхмыг" }),
  burger: disclosure("Open menu", { en: "menu", mn: "Цэсийг" }),
  navbar: disclosure("Open menu", { en: "mobile menu", mn: "Гар утасны цэсийг" }),
  menu: disclosure("Projects", { en: "submenu", mn: "Дэд цэсийг" }),
  sidebar: disclosure(
    "Collapse sidebar",
    { en: "sidebar", mn: "Хажуу самбарыг" },
    "Collapses or expands the",
    "хураана эсвэл дэлгэнэ",
  ),
  menubar: {
    target: { role: "menuitem", name: "File" },
    rows: [
      {
        keys: ["Enter"],
        en: "Opens the menu and focuses its first item (Space and ↓ too)",
        mn: "Цэсийг нээж эхний зүйлд focus хийнэ (Space болон ↓ ч мөн)",
        check: [{ popup: "menu", open: true }, { focus: "inside" }],
      },
      {
        keys: ["ArrowRight"],
        en: "Moves to the next menu in the bar (← to the previous)",
        mn: "Мөр дэх дараагийн цэс рүү шилжинэ (← өмнөх рүү)",
        check: [{ focus: "moves" }],
      },
      escapeCloses("menu", ["Enter"]),
    ],
  },
  editable: {
    target: { role: "button", name: "Document title" },
    rows: [
      {
        keys: ["Enter"],
        en: "Starts editing in a text field; Enter saves, Escape cancels",
        mn: "Текст талбарт засаж эхэлнэ; Enter хадгална, Escape цуцална",
        check: [{ focus: "moves" }],
      },
    ],
  },
  "sortable-list": {
    target: { role: "button", name: /^Move / },
    rows: [
      {
        keys: ["Space"],
        en: "Picks the item up; ↑ ↓ move it, Space drops it, Escape puts it back",
        mn: "Зүйлийг өргөнө; ↑ ↓ зөөнө, Space тавина, Escape буцаана",
        check: [{ pressed: "toggles" }],
      },
    ],
  },
  "color-picker": {
    target: { role: "slider", name: "Hue" },
    rows: valueKeys({ en: "; Shift moves faster", mn: "" }),
  },
  "date-picker": dialogTrigger("Select a date", { en: "calendar", mn: "Календарийг" }),
  "date-range-picker": pickerField("dialog", { en: "calendar", mn: "Календарийг" }),
  "month-picker": pickerField("grid", { en: "months", mn: "Сарын жагсаалтыг" }),
  "time-picker": pickerField("dialog", { en: "time panel", mn: "Цагийн самбарыг" }),
  "tree-select": pickerField("tree", { en: "tree", mn: "Модыг" }),
  cascader: pickerField("listbox", { en: "list", mn: "Жагсаалтыг" }),
  "event-calendar": {
    target: { role: "gridcell" },
    rows: [
      {
        keys: ["ArrowRight"],
        en: "Moves to the next day (↑ ↓ by a week, Home and End to the week's ends)",
        mn: "Дараагийн өдөр рүү шилжинэ (↑ ↓ долоо хоногоор, Home ба End долоо хоногийн эхлэл, төгсгөл рүү)",
        check: [{ focus: "moves" }],
      },
    ],
  },
} satisfies Record<string, KeyMap>);

/** How a key name reads in the table. */
export const keyLabel = (key: string) =>
  key
    .replace("ArrowDown", "↓")
    .replace("ArrowUp", "↑")
    .replace("ArrowLeft", "←")
    .replace("ArrowRight", "→");
