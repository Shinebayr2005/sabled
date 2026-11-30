import React from "react";
import { createPortal } from "react-dom";

/**
 * Renders children into document.body, outside any `overflow: hidden` or
 * stacking-context ancestor. React events still bubble through the React
 * tree, so parents (e.g. a Modal) keep receiving them. Renders nothing on the
 * server.
 */
const Portal: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  if (typeof document === "undefined") return null;
  return createPortal(children, document.body);
};

export default Portal;
