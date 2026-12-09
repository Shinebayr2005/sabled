import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx } from "../../utils/cx";

export type ContainerSize = "sm" | "md" | "lg" | "xl" | "full";

export interface ContainerProps extends React.HTMLAttributes<HTMLElement> {
  /** Maximum width: sm 40rem, md 48rem, lg 64rem, xl 80rem (default), full = no limit. */
  size?: ContainerSize;
  /** Side padding that grows with the screen. On by default. */
  padded?: boolean;
  as?: React.ElementType;
}

const maxWidth: Record<ContainerSize, string> = {
  sm: "max-w-[40rem]",
  md: "max-w-[48rem]",
  lg: "max-w-[64rem]",
  xl: "max-w-[80rem]",
  full: "max-w-none",
};

/** Centres content and limits how wide it gets. */
const Container = forwardRef<HTMLElement, ContainerProps>(
  ({ size = "xl", padded = true, as: Comp = "div", className, ...props }, ref) => (
    <Comp
      ref={ref}
      className={cx(
        "sb mx-auto w-full",
        maxWidth[size],
        padded && "max-sm:px-4 sm:max-lg:px-6 lg:px-8",
        className,
      )}
      {...props}
    />
  ),
);
Container.displayName = "Container";
export default Container;
