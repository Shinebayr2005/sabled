import "../../styles/base.css";
import "./styles.css";
import React from "react";
import Popover, { type PopoverPlacement } from "../popover/Popover";

export interface HoverCardProps {
  classNames?: Partial<Record<"base" | "trigger" | "content", string>>;
  styles?: Partial<Record<"base" | "trigger" | "content", React.CSSProperties>>;

  /** The link or name that shows the card on hover and focus. */
  children: React.ReactElement;
  /** Card content: a profile, a link preview. */
  content: React.ReactNode;
  placement?: PopoverPlacement;
  /** Delay before it closes (ms), so the pointer can move onto the card. Default 200. */
  closeDelay?: number;
  showArrow?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  /** Accessible name of the card. */
  "aria-label"?: string;
}

/** A preview card on hover or focus (user profiles, link previews). Sighted pointer users get extra context; the trigger still works on its own. */
const HoverCard: React.FC<HoverCardProps> = ({
  children,
  content,
  placement = "bottom",
  closeDelay = 200,
  showArrow = false,
  className,
  ...props
}) => (
  <Popover
    trigger="hover"
    content={content}
    placement={placement}
    closeDelay={closeDelay}
    showArrow={showArrow}
    className={className}
    {...props}
  >
    {children}
  </Popover>
);
export default HoverCard;
