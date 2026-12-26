import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import type { SbColor, SbSize } from "../../utils/props";

/** What a CheckboxGroup hands to its Checkboxes. */
export interface CheckboxGroupContextValue {
  value: string[];
  toggle: (value: string, checked: boolean) => void;
  name?: string;
  color?: SbColor;
  size?: SbSize;
  icon?: ReactNode;
  isDisabled?: boolean;
  isInvalid?: boolean;
  describedBy?: string;
}

export const CheckboxGroupContext = createContext<CheckboxGroupContextValue | null>(null);
export const useCheckboxGroup = () => useContext(CheckboxGroupContext);
