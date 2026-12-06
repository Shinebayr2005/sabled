import { createContext, useContext } from "react";
import type { ButtonColor, ButtonRadius, ButtonSize, ButtonVariant } from "./Button";

/** Defaults a ButtonGroup hands to the Buttons inside it. */
export interface ButtonGroupContextValue {
  variant?: ButtonVariant;
  color?: ButtonColor;
  size?: ButtonSize;
  radius?: ButtonRadius;
  isDisabled?: boolean;
}

export const ButtonGroupContext = createContext<ButtonGroupContextValue | null>(null);
export const useButtonGroup = () => useContext(ButtonGroupContext);
