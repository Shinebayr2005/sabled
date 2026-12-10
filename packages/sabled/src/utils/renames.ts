/**
 * Prop values renamed before 1.0 (old value → new value). Old values keep
 * working until 1.0 and warn once in development (see deprecate.ts).
 *
 * Names follow the most used libraries: `outlined` (MUI, Ant Design) instead
 * of `bordered`, and for text fields `filled` instead of `flat`.
 *
 * Each component imports only the table it needs, so the others are
 * tree-shaken away. VALUE_RENAMES gathers them for the docs generator, which
 * keeps old values out of the prop tables and playgrounds.
 */

export const SIZE_RENAMES: Record<string, string> = {
  small: "sm",
  medium: "md",
  large: "lg",
  xlarge: "xl",
};

/** Components whose only change is `bordered` → `outlined`. */
export const OUTLINED_RENAMES: Record<string, string> = { bordered: "outlined" };

/** Text fields: Input, Textarea, NumberInput, DatePicker. */
export const FIELD_RENAMES: Record<string, string> = { flat: "filled", bordered: "outlined" };

export const RADIO_RENAMES: Record<string, string> = {
  bordered: "outlined",
  soft: "light",
  "outline-filled": "solid",
};

/** `standard` was MUI's word for the underline look; `borderless` is Ant Design's. */
export const SELECT_RENAMES: Record<string, string> = {
  standard: "underlined",
  ghost: "borderless",
};

/** Component → prop → renames; "*" applies to every component. Docs only. */
export const VALUE_RENAMES: Record<string, Record<string, Record<string, string>>> = {
  "*": { size: SIZE_RENAMES },
  Accordion: { variant: OUTLINED_RENAMES },
  Alert: { variant: OUTLINED_RENAMES },
  Badge: { variant: OUTLINED_RENAMES },
  Button: { variant: OUTLINED_RENAMES },
  ButtonGroup: { variant: OUTLINED_RENAMES },
  Card: { variant: OUTLINED_RENAMES },
  Chip: { variant: OUTLINED_RENAMES },
  confirm: { confirmVariant: OUTLINED_RENAMES, cancelVariant: OUTLINED_RENAMES },
  Pagination: { variant: OUTLINED_RENAMES },
  Progress: { variant: OUTLINED_RENAMES },
  Tabs: { variant: OUTLINED_RENAMES },
  Tooltip: { variant: OUTLINED_RENAMES },
  Radio: { variant: RADIO_RENAMES },
  RadioGroup: { variant: RADIO_RENAMES },
  Input: { variant: FIELD_RENAMES },
  SearchInput: { variant: FIELD_RENAMES },
  Textarea: { variant: FIELD_RENAMES },
  NumberInput: { variant: FIELD_RENAMES },
  DatePicker: { variant: FIELD_RENAMES },
  Select: { variant: SELECT_RENAMES },
};
