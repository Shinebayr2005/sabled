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
          "Accessible React components that style themselves: no provider, no CSS import, no setup.",
        Page: lazy(() => import("./pages/Introduction")),
      },
      {
        id: "installation",
        title: "Installation",
        path: "/installation",
        description: "Add sabled to a React, Vite or Next.js project in one command.",
        Page: lazy(() => import("./pages/Installation")),
      },
      {
        id: "theming",
        title: "Theming",
        path: "/theming",
        description:
          "Change colors, corner radius and light/dark mode at runtime — no provider, no rebuild.",
        Page: lazy(() => import("./pages/Theming")),
      },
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
        "input",
        "Input",
        "Single-line text field with label, helper text, validation, clear button and password toggle.",
        () => import("./pages/components/InputDocs"),
      ),
      c(
        "textarea",
        "Textarea",
        "Multi-line text field that grows with its content, with an optional character count.",
        () => import("./pages/components/TextareaDocs"),
      ),
      c(
        "select",
        "Select",
        "Pick one or many options from a list, with search, groups and full keyboard support.",
        () => import("./pages/components/SelectDocs"),
      ),
      c(
        "checkbox",
        "Checkbox",
        "Toggle a single option on or off, including an indeterminate state.",
        () => import("./pages/components/CheckboxDocs"),
      ),
      c(
        "radio",
        "Radio",
        "Choose exactly one option from a group, navigated with the arrow keys.",
        () => import("./pages/components/RadioDocs"),
        "RadioGroup",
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
        "date-picker",
        "DatePicker",
        "A field that opens a keyboard-friendly calendar, with limits, unavailable days and locales.",
        () => import("./pages/components/DatePickerDocs"),
      ),
      c(
        "upload",
        "Upload",
        "Pick or drop files, check them, and upload them with progress and retry.",
        () => import("./pages/components/UploadDocs"),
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
    title: "Data display",
    pages: [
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
        "Ask before a destructive action with await confirm() — no state, no JSX.",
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
