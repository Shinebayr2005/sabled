/**
 * Look of a text field's box (Input, Textarea, Select): background, border
 * and their focused state, by variant and colour. Shared so every field
 * looks the same next to the others.
 *
 * Tints are see-through (`/10`), not the 50 shade: in dark mode the 50
 * shade mixes towards black and turned a field on a grey panel into a
 * black hole.
 *
 * The components' styles.css files @source this file, so these classes
 * are generated in each of their stylesheets.
 */

export type FieldVariant = "filled" | "faded" | "outlined" | "underlined" | "borderless";
export type FieldColor = "default" | "primary" | "secondary" | "success" | "warning" | "danger";

export function fieldClasses(color: FieldColor, variant: FieldVariant, focused: boolean): string {
  if (variant === "borderless")
    return `bg-transparent border-2 border-transparent ${focused ? "bg-default-100" : "hover:bg-default-100"}`;
  const map = {
    default: {
      filled: `border-2 ${focused ? "bg-content1 border-default-400" : "bg-default-100 hover:bg-default-200 border-transparent"}`,
      faded: `bg-default-50 border ${focused ? "border-default-400 bg-content1" : "border-default-200"}`,
      outlined: `bg-transparent border-2 ${focused ? "border-default-400" : "border-default-300"}`,
      underlined: `bg-transparent border-b-2 rounded-none ${
        focused ? "border-default-400" : "border-default-300"
      }`,
    },
    primary: {
      filled: `border-2 ${focused ? "bg-content1 border-primary" : "bg-primary/5 hover:bg-primary/10 border-transparent"}`,
      faded: `bg-primary/5 border ${focused ? "border-primary bg-content1" : "border-primary/20"}`,
      outlined: `bg-transparent border-2 ${focused ? "border-primary" : "border-primary/30"}`,
      underlined: `bg-transparent border-b-2 rounded-none ${
        focused ? "border-primary" : "border-primary/30"
      }`,
    },
    secondary: {
      filled: `border-2 ${focused ? "bg-content1 border-secondary-500" : "bg-secondary-500/10 hover:bg-secondary-500/15 border-transparent"}`,
      faded: `bg-secondary-500/5 border ${
        focused ? "border-secondary-500 bg-content1" : "border-secondary-500/30"
      }`,
      outlined: `bg-transparent border-2 ${focused ? "border-secondary-500" : "border-secondary-300"}`,
      underlined: `bg-transparent border-b-2 rounded-none ${
        focused ? "border-secondary-500" : "border-secondary-300"
      }`,
    },
    success: {
      filled: `border-2 ${focused ? "bg-content1 border-success-500" : "bg-success-500/10 hover:bg-success-500/15 border-transparent"}`,
      faded: `bg-success-500/5 border ${focused ? "border-success-500 bg-content1" : "border-success-500/30"}`,
      outlined: `bg-transparent border-2 ${focused ? "border-success-500" : "border-success-300"}`,
      underlined: `bg-transparent border-b-2 rounded-none ${
        focused ? "border-success-500" : "border-success-300"
      }`,
    },
    warning: {
      filled: `border-2 ${focused ? "bg-content1 border-warning-500" : "bg-warning-500/10 hover:bg-warning-500/15 border-transparent"}`,
      faded: `bg-warning-500/5 border ${
        focused ? "border-warning-500 bg-content1" : "border-warning-500/30"
      }`,
      outlined: `bg-transparent border-2 ${focused ? "border-warning-500" : "border-warning-300"}`,
      underlined: `bg-transparent border-b-2 rounded-none ${
        focused ? "border-warning-500" : "border-warning-300"
      }`,
    },
    danger: {
      filled: `border-2 ${focused ? "bg-content1 border-danger-500" : "bg-danger-500/10 hover:bg-danger-500/15 border-transparent"}`,
      faded: `bg-danger-500/5 border ${focused ? "border-danger-500 bg-content1" : "border-danger-500/30"}`,
      outlined: `bg-transparent border-2 ${focused ? "border-danger-500" : "border-danger-300"}`,
      underlined: `bg-transparent border-b-2 rounded-none ${
        focused ? "border-danger-500" : "border-danger-300"
      }`,
    },
  };
  return map[color][variant];
}

/** Focus ring around a field (not used by the underlined variant). */
export const fieldRing: Record<FieldColor, string> = {
  default: "focus-visible:ring-2 focus-visible:ring-default-500/20",
  primary: "focus-visible:ring-2 focus-visible:ring-primary/20",
  secondary: "focus-visible:ring-2 focus-visible:ring-secondary-500/20",
  success: "focus-visible:ring-2 focus-visible:ring-success-500/20",
  warning: "focus-visible:ring-2 focus-visible:ring-warning-500/20",
  danger: "focus-visible:ring-2 focus-visible:ring-danger-500/20",
};

/** The same ring for a box whose focusable control sits inside it. */
export const fieldRingWithin: Record<FieldColor, string> = {
  default: "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-default-500/20",
  primary: "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/20",
  secondary: "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-secondary-500/20",
  success: "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-success-500/20",
  warning: "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-warning-500/20",
  danger: "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-danger-500/20",
};
