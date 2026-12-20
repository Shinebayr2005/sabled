/**
 * Keyboard map of each interactive component. The docs page renders it as a
 * table and e2e/keyboard-map.spec.ts presses every row on that page and checks
 * the outcome, so the table cannot drift from what the component does.
 */

/** What a row's key press must do, checked in the browser. */
export type KeyCheck =
  | { popup: "listbox" | "menu" | "dialog" | "tooltip"; open: boolean }
  /** returns: back on the target; inside: within the open popup; moves: elsewhere than before */
  | { focus: "returns" | "inside" | "moves" }
  | { checked: "toggles" | "next" }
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
    role: "combobox" | "button" | "tab" | "checkbox" | "switch" | "radio" | "slider";
    name?: string;
  };
  rows: KeyRow[];
}

const escapeCloses = (popup: "listbox" | "menu" | "dialog", setup: string[]): KeyRow => ({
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

/** How a key name reads in the table. */
export const keyLabel = (key: string) =>
  key
    .replace("ArrowDown", "↓")
    .replace("ArrowUp", "↑")
    .replace("ArrowLeft", "←")
    .replace("ArrowRight", "→");
