import "../../styles/base.css";
import "./styles.css";
import React from "react";
import Confirm, { type ConfirmProps } from "../confirm/Confirm";

export interface AlertDialogProps extends Omit<ConfirmProps, "afterClose"> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * The JSX form of `confirm()`: a dialog that asks before something
 * important. Same props as Confirm, controlled with `open`.
 */
const AlertDialog: React.FC<AlertDialogProps> = ({ open, onOpenChange, ...props }) =>
  open ? <Confirm {...props} afterClose={() => onOpenChange(false)} /> : null;
export default AlertDialog;
