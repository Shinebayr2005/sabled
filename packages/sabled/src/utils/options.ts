import type React from "react";

export interface ListOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  group?: string;
}
export type ListOptionInput = string | ListOption;

export const toOption = (o: ListOptionInput): ListOption =>
  typeof o === "string" ? { value: o, label: o } : o;

/** Default filter: case- and accent-insensitive "contains". */
export const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
export const defaultFilter = (o: ListOption, q: string) =>
  fold(o.label).includes(fold(q)) || fold(o.value).includes(fold(q));
