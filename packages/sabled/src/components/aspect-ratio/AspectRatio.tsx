import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { merge } from "../../utils/cx";

export interface AspectRatioProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Width divided by height: `16 / 9` (default), `1`, `4 / 3`... */
  ratio?: number;
}

/**
 * Keeps its content at a fixed width-to-height ratio. An image or video
 * inside fills the box and is cropped to fit.
 */
const AspectRatio = forwardRef<HTMLDivElement, AspectRatioProps>(
  ({ ratio = 16 / 9, className, style, ...props }, ref) => (
    <div
      ref={ref}
      className={merge(
        "sb relative w-full overflow-hidden [&>*]:absolute [&>*]:inset-0 [&>*]:size-full [&>img]:object-cover [&>video]:object-cover",
        className,
      )}
      style={{ aspectRatio: String(ratio), ...style }}
      {...props}
    />
  ),
);
AspectRatio.displayName = "AspectRatio";
export default AspectRatio;
