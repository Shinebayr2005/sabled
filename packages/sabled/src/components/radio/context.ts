import { createContext, useContext } from "react";

export type RadioGroupOrientation = "horizontal" | "vertical";
export type RadioGroupSize = "sm" | "md" | "lg";
export type RadioGroupColor =
  "default" | "primary" | "secondary" | "success" | "warning" | "danger";
export type RadioGroupVariant =
  "solid" | "bordered" | "light" | "ghost" | "flat" | "soft" | "outline-filled";

export interface RadioGroupContextType {
  value?: string;
  onChange?: (value: string) => void;
  name: string;
  size?: RadioGroupSize;
  color?: RadioGroupColor;
  variant?: RadioGroupVariant;
  disabled?: boolean;
  isInvalid?: boolean;
  isRequired?: boolean;
}

export const RadioGroupContext = createContext<RadioGroupContextType | null>(null);

/** Group context, or null when the Radio is used on its own. */
export const useOptionalRadioGroup = () => useContext(RadioGroupContext);

export const useRadioGroup = () => {
  const context = useContext(RadioGroupContext);
  if (!context) {
    throw new Error("useRadioGroup must be used within RadioGroup");
  }
  return context;
};
